//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ILockable } from "../base/thread/ILockable";
import { ISharedTimedLockable } from "../base/thread/ISharedTimedLockable";
import { List } from "../container/List";
import { InvalidArgument } from "../exception/InvalidArgument";
import { AccessType } from "../internal/thread/AccessType";
import { _Set_timer } from "../internal/thread/_Set_timer";

/**
 * Mutex with exclusive and shared modes and timed acquisition.
 *
 * Port of C++ `std::shared_timed_mutex`. Requests are granted in arrival
 * order. A waiting exclusive request makes every later shared request wait.
 * Consecutive shared requests at the head of the queue acquire together.
 *
 * The mutex records no owner. Any caller can release a held lock, where C++
 * requires the owning thread. A request from a caller that already holds a
 * lock is granted or queued like any other request, where C++ leaves it
 * undefined.
 *
 * A timed request waits in the queue until it is granted or a `setTimeout()`
 * timer fires. A nonpositive timeout or past deadline keeps the request queued
 * until the next timer turn, and the call resolves to `true` when the request
 * is granted before then. C++ instead makes a nonpositive timeout or past
 * deadline act like `try_lock()` or `try_lock_shared()`. A request that times
 * out leaves the queue, and the shared requests that waited only for it
 * acquire the lock.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class SharedTimedMutex implements ISharedTimedLockable {
  /**
   * Object whose class name the error messages report.
   */
  private source_: ILockable;
  /**
   * Holders followed by waiters, in arrival order.
   */
  private queue_: List<IResolver>;

  /**
   * Number of exclusive requests that hold or wait.
   */
  private writing_: number;
  /**
   * Number of shared requests that hold or wait.
   */
  private reading_: number;

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create an unlocked mutex.
   */
  public constructor();

  /**
   * Create an unlocked mutex that names `source` in its error messages.
   *
   * @param source Mutex that delegates to this one.
   *
   * @internal
   */
  public constructor(source: ILockable);

  public constructor(source: ILockable | null = null) {
    this.source_ = source !== null ? source : this;
    this.queue_ = new List();

    this.writing_ = 0;
    this.reading_ = 0;
  }

  /**
   * Get the mode of the oldest request in the queue.
   *
   * @returns The mode of the head of the queue, or `null` when the queue is
   * empty.
   */
  private _Current_access_type(): AccessType | null {
    return this.queue_.empty() ? null : this.queue_.front().accessType;
  }

  /* ---------------------------------------------------------
        WRITE LOCK
    --------------------------------------------------------- */
  /**
   * @inheritDoc
   */
  public lock(): Promise<void> {
    return new Promise((resolve) => {
      // CONSTRUCT RESOLVER
      const resolver: IResolver = {
        handler:
          this.writing_++ === 0 && this.reading_ === 0 ? null : () => resolve(),
        accessType: AccessType.WRITE,
      };
      this.queue_.push_back(resolver);

      // LOCK OR WAIT
      if (resolver.handler === null) resolve();
    });
  }

  /**
   * @inheritDoc
   */
  public async try_lock(): Promise<boolean> {
    // LOCKABLE ?
    if (this.writing_ !== 0 || this.reading_ !== 0) return false;

    // CONSTRUCT RESOLVER
    this.queue_.push_back({
      handler: null,
      accessType: AccessType.WRITE,
    });

    // RETURNS
    ++this.writing_;
    return true;
  }

  /**
   * @inheritDoc
   */
  public try_lock_for(ms: number): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      const lockable: boolean = this.writing_++ === 0 && this.reading_ === 0;
      this._Request(AccessType.WRITE, lockable, ms, resolve, () => {
        --this.writing_;
      });
    });
  }

  /**
   * @inheritDoc
   */
  public async try_lock_until(at: Date): Promise<boolean> {
    // COMPUTE MILLISECONDS TO WAIT
    const now: Date = new Date();
    const ms: number = at.getTime() - now.getTime();

    return await this.try_lock_for(ms);
  }

  /**
   * @inheritDoc
   */
  public async unlock(): Promise<void> {
    if (this._Current_access_type() !== AccessType.WRITE)
      throw new InvalidArgument(
        `Error on std.${this.source_.constructor.name}.unlock(): this mutex is free on the unique lock.`,
      );

    --this.writing_;
    this.queue_.pop_front();

    this._Release();
  }

  /* ---------------------------------------------------------
        READ LOCK
    --------------------------------------------------------- */
  /**
   * Acquire a shared lock, waiting while an exclusive request holds or waits.
   *
   * The returned promise resolves when the caller holds the lock. Release it
   * with `unlock_shared()`.
   */
  public lock_shared(): Promise<void> {
    return new Promise((resolve) => {
      const resolver: IResolver = {
        handler: this.writing_ === 0 ? null : () => resolve(),
        accessType: AccessType.READ,
      };
      this.queue_.push_back(resolver);

      ++this.reading_;
      if (resolver.handler === null) resolve();
    });
  }

  /**
   * Try to acquire a shared lock without waiting.
   *
   * @returns Promise resolving to `true` when the lock is acquired, or `false`
   * when an exclusive request holds or waits.
   */
  public async try_lock_shared(): Promise<boolean> {
    if (this.writing_ !== 0) return false;

    ++this.reading_;
    this.queue_.push_back({
      handler: null,
      accessType: AccessType.READ,
    });
    return true;
  }

  /**
   * @inheritDoc
   */
  public try_lock_shared_for(ms: number): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      ++this.reading_;
      this._Request(AccessType.READ, this.writing_ === 0, ms, resolve, () => {
        --this.reading_;
      });
    });
  }

  /**
   * @inheritDoc
   */
  public async try_lock_shared_until(at: Date): Promise<boolean> {
    // COMPUTE MILLISECONDS TO WAIT
    const now: Date = new Date();
    const ms: number = at.getTime() - now.getTime();

    return await this.try_lock_shared_for(ms);
  }

  /**
   * @inheritDoc
   */
  public async unlock_shared(): Promise<void> {
    if (this._Current_access_type() !== AccessType.READ)
      throw new InvalidArgument(
        `Error on std.${this.source_.constructor.name}.unlock_shared(): this mutex is free on the shared lock.`,
      );

    --this.reading_;
    this.queue_.pop_front();

    this._Release();
  }

  /* ---------------------------------------------------------
        TIMED REQUEST
    --------------------------------------------------------- */
  /**
   * Queue a timed request, and withdraw it when it waits for `ms`.
   *
   * @param accessType Mode of the request.
   * @param lockable Whether the request acquires the lock at once.
   * @param ms Maximum wait in milliseconds.
   * @param resolve Function that takes whether the request was granted.
   * @param withdraw Function that takes a request that timed out off the count
   * of its mode.
   */
  private _Request(
    accessType: AccessType,
    lockable: boolean,
    ms: number,
    resolve: (success: boolean) => void,
    withdraw: () => void,
  ): void {
    if (lockable) {
      this.queue_.push_back({ handler: null, accessType });
      return resolve(true);
    }

    // CONSTRUCT RESOLVER
    const it: List.Iterator<IResolver> = this.queue_.insert(this.queue_.end(), {
      handler: (success) => {
        cancel();
        resolve(success);
      },
      accessType,
    });

    // GIVE UP AFTER TIMEOUT, UNLESS A GRANT CANCELS THE TIMER
    const cancel: () => void = _Set_timer(ms, () => {
      withdraw();
      this._Cancel(it);
      resolve(false);
    });
  }

  /* ---------------------------------------------------------
        RELEASE
    --------------------------------------------------------- */
  /**
   * Grant the waiting requests that now head the queue.
   *
   * Grants the run of shared requests at the head of the queue, or the single
   * exclusive request at the head.
   */
  private _Release(): void {
    // STEP TO THE NEXT LOCKS
    const current: AccessType | null = this._Current_access_type();
    const handlers: Array<(success: boolean) => void> = [];

    for (const resolver of this.queue_) {
      // DIFFERENT ACCESS TYPE COMES?
      if (resolver.accessType !== current) break;
      // COPY AND CLEAR
      else if (resolver.handler !== null) {
        handlers.push(resolver.handler);
        resolver.handler = null;
      }

      // STOP AFTER WRITE LOCK
      if (resolver.accessType === AccessType.WRITE) break;
    }

    // CALL THE HANDLERS
    for (const handler of handlers) handler(true);
  }

  /**
   * Remove a waiting request whose timeout elapsed.
   *
   * When the preceding entry holds the lock, grant the requests at the head of
   * the queue again, so shared requests that waited only for the removed one
   * acquire the lock.
   *
   * @param it Position of the request in the queue.
   */
  private _Cancel(it: List.Iterator<IResolver>): void {
    // CLEAR THE HANDLER TO AVOID THE `this._Release()`
    this.queue_.erase(it);
    it.value.handler = null;

    // RELEASE IF IT IS THE LASTEST RESOLVER
    const prev: List.Iterator<IResolver> = it.prev();
    if (!prev.equals(this.queue_.end()) && prev.value.handler === null)
      this._Release();
  }
}

/**
 * Queue entry of one lock request.
 */
interface IResolver {
  /**
   * Function that grants the waiting request; `null` once it holds the lock.
   */
  handler: ((success: boolean) => void) | null;
  /**
   * Mode of the request.
   */
  accessType: AccessType;
}
