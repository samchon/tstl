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
import { sleep_for } from "./sleep_for";

/**
 * Asynchronous mutex that supports timeouts in both exclusive and shared
 * modes.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class SharedTimedMutex implements ISharedTimedLockable {
  private source_: ILockable;
  private queue_: List<IResolver>;

  private writing_: number;
  private reading_: number;

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create an unlocked mutex.
   */
  public constructor();

  /**
   * @internal
   */
  public constructor(source: ILockable);

  public constructor(source: ILockable | null = null) {
    this.source_ = source !== null ? source : this;
    this.queue_ = new List();

    this.writing_ = 0;
    this.reading_ = 0;
  }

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
      // CONSTRUCT RESOLVER
      const it: List.Iterator<IResolver> = this.queue_.insert(
        this.queue_.end(),
        {
          handler:
            this.writing_++ === 0 && this.reading_ === 0 ? null : resolve,
          accessType: AccessType.WRITE,
        },
      );

      if (it.value.handler === null) resolve(true); // SUCCESS
      else {
        // AUTOMATIC UNLOCK AFTER TIMEOUT
        void sleep_for(ms).then(() => {
          // NOT YET, THEN DO UNLOCK
          if (it.value.handler !== null) {
            --this.writing_;
            this._Cancel(it);
            resolve(false);
          }
        });
      }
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
   * @inheritDoc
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
   * @inheritDoc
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
      // CONSTRUCT RESOLVER
      const it: List.Iterator<IResolver> = this.queue_.insert(
        this.queue_.end(),
        {
          handler: this.writing_ === 0 ? null : resolve,
          accessType: AccessType.READ,
        },
      );

      ++this.reading_;
      if (it.value.handler === null) resolve(true);
      else {
        // AUTOMATIC UNLOCK AFTER TIMEOUT
        void sleep_for(ms).then(() => {
          // NOT YET, THEN DO UNLOCK
          if (it.value.handler !== null) {
            --this.reading_;
            this._Cancel(it);
            resolve(false);
          }
        });
      }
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
        RELEASE
    --------------------------------------------------------- */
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
   * Pop a waiter whose timeout elapsed. Its caller then returns failure, after
   * the waiters this releases.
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

interface IResolver {
  /**
   * Grants the waiting lock; `null` once granted.
   */
  handler: ((success: boolean) => void) | null;
  accessType: AccessType;
}
