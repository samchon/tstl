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
import { Clock } from "../internal/thread/Clock";
import { _Set_timer } from "../internal/thread/_Set_timer";
import { _Steady_clock } from "../internal/thread/_Steady_clock";
import { _System_clock } from "../internal/thread/_System_clock";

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
 * A timed request waits in the queue until it is granted or its deadline
 * passes. A nonpositive timeout or past deadline acts like `try_lock()` or
 * `try_lock_shared()`. A request that times out leaves the queue, and the
 * shared requests that waited only for it acquire the lock.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class SharedTimedMutex implements ISharedTimedLockable {
  /**
   * Object whose class name the error messages report.
   */
  private source_: ILockable;
  /**
   * Waiting requests in arrival order.
   *
   * Nothing waits while the mutex is free, and an exclusive request heads the
   * queue while shared locks are held.
   */
  private queue_: List<IRequest>;

  /**
   * Whether an exclusive lock is held.
   */
  private writing_: boolean;
  /**
   * Number of shared locks held.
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

    this.writing_ = false;
    this.reading_ = 0;
  }

  /* ---------------------------------------------------------
        WRITE LOCK
    --------------------------------------------------------- */
  /**
   * @inheritDoc
   */
  public lock(): Promise<void> {
    return this._Lock(AccessType.WRITE);
  }

  /**
   * @inheritDoc
   */
  public async try_lock(): Promise<boolean> {
    return this._Try_lock(AccessType.WRITE);
  }

  /**
   * @inheritDoc
   */
  public try_lock_for(ms: number): Promise<boolean> {
    return this._Try_lock_until(
      AccessType.WRITE,
      _Steady_clock() + ms,
      _Steady_clock,
    );
  }

  /**
   * @inheritDoc
   */
  public try_lock_until(at: Date): Promise<boolean> {
    return this._Try_lock_until(AccessType.WRITE, at.getTime(), _System_clock);
  }

  /**
   * @inheritDoc
   */
  public async unlock(): Promise<void> {
    if (!this.writing_)
      throw new InvalidArgument(
        `Error on std.${this.source_.constructor.name}.unlock(): this mutex is free on the unique lock.`,
      );

    this.writing_ = false;
    this._Grant();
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
    return this._Lock(AccessType.READ);
  }

  /**
   * Try to acquire a shared lock without waiting.
   *
   * @returns Promise resolving to `true` when the lock is acquired, or `false`
   * when an exclusive request holds or waits.
   */
  public async try_lock_shared(): Promise<boolean> {
    return this._Try_lock(AccessType.READ);
  }

  /**
   * @inheritDoc
   */
  public try_lock_shared_for(ms: number): Promise<boolean> {
    return this._Try_lock_until(
      AccessType.READ,
      _Steady_clock() + ms,
      _Steady_clock,
    );
  }

  /**
   * @inheritDoc
   */
  public try_lock_shared_until(at: Date): Promise<boolean> {
    return this._Try_lock_until(AccessType.READ, at.getTime(), _System_clock);
  }

  /**
   * @inheritDoc
   */
  public async unlock_shared(): Promise<void> {
    if (this.reading_ === 0)
      throw new InvalidArgument(
        `Error on std.${this.source_.constructor.name}.unlock_shared(): this mutex is free on the shared lock.`,
      );

    --this.reading_;
    this._Grant();
  }

  /* ---------------------------------------------------------
        REQUESTS
    --------------------------------------------------------- */
  /**
   * Acquire a lock, waiting in the queue while it is not available.
   *
   * @param accessType Mode of the lock.
   */
  private _Lock(accessType: AccessType): Promise<void> {
    return new Promise((resolve) => {
      if (this._Try_lock(accessType)) resolve();
      else this.queue_.push_back({ accessType, handler: () => resolve() });
    });
  }

  /**
   * Acquire a lock if it is available and no request waits for it.
   *
   * @param accessType Mode of the lock.
   * @returns Whether the lock was acquired.
   */
  private _Try_lock(accessType: AccessType): boolean {
    // A REQUEST THAT WAITS COMES FIRST
    if (!this.queue_.empty() || !this._Is_available(accessType)) return false;

    this._Hold(accessType);
    return true;
  }

  /**
   * Acquire a lock, waiting in the queue until `deadline` at most.
   *
   * @param accessType Mode of the lock.
   * @param deadline Deadline on `clock`.
   * @param clock Clock that measures the deadline.
   * @returns Promise resolving to `true` when the lock is acquired in time, or
   * `false` when the deadline passes first.
   */
  private async _Try_lock_until(
    accessType: AccessType,
    deadline: number,
    clock: Clock,
  ): Promise<boolean> {
    if (this._Try_lock(accessType)) return true;
    if (!(deadline > clock())) return false;

    return await new Promise<boolean>((resolve) => {
      const it: List.Iterator<IRequest> = this.queue_.insert(
        this.queue_.end(),
        {
          accessType,
          handler: () => {
            cancel();
            resolve(true);
          },
        },
      );

      // GIVE UP AT THE DEADLINE, UNLESS A GRANT CANCELS THE TIMER
      const cancel: () => void = _Set_timer(deadline, clock, () => {
        this.queue_.erase(it);
        this._Grant(); // SHARED REQUESTS MAY HAVE WAITED ONLY FOR THIS ONE
        resolve(false);
      });
    });
  }

  /* ---------------------------------------------------------
        STATE
    --------------------------------------------------------- */
  /**
   * Test whether the locks held admit another one.
   *
   * @param accessType Mode of the other lock.
   */
  private _Is_available(accessType: AccessType): boolean {
    return (
      !this.writing_ && (accessType === AccessType.READ || this.reading_ === 0)
    );
  }

  /**
   * Record a lock that is available as held.
   *
   * @param accessType Mode of the lock.
   */
  private _Hold(accessType: AccessType): void {
    if (accessType === AccessType.WRITE) this.writing_ = true;
    else ++this.reading_;
  }

  /**
   * Grant the requests at the head of the queue that are now available.
   *
   * Grants the exclusive request at the head, or the run of shared requests
   * there.
   */
  private _Grant(): void {
    while (!this.queue_.empty()) {
      const request: IRequest = this.queue_.front();
      if (!this._Is_available(request.accessType)) return;

      this.queue_.pop_front();
      this._Hold(request.accessType);
      request.handler();
    }
  }
}

/**
 * Waiting request of a lock.
 */
interface IRequest {
  /**
   * Mode of the request.
   */
  accessType: AccessType;
  /**
   * Function that resolves the request once it holds the lock.
   */
  handler: () => void;
}
