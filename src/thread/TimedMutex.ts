//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ITimedLockable } from "../base/thread/ITimedLockable";
import { SharedTimedMutex } from "./SharedTimedMutex";

/**
 * Mutex that one caller holds at a time, with timed acquisition.
 *
 * Port of C++ `std::timed_mutex`. Requests are granted in arrival order.
 *
 * The mutex records no owner. Any caller can release it, where C++ requires
 * the owning thread. A lock request from a caller that already holds the
 * mutex waits like any other request, where C++ leaves it undefined.
 *
 * A timed request waits in the queue until a release grants it or a
 * `setTimeout()` timer fires. A nonpositive timeout or past deadline keeps the
 * request queued until the next timer turn, and the call resolves to `true`
 * when a release grants it before then. C++ instead makes a nonpositive
 * timeout or past deadline act like `try_lock()`. A request that times out
 * leaves the queue.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class TimedMutex implements ITimedLockable {
  /**
   * Mutex that implements the operations.
   */
  private mutex_: SharedTimedMutex;

  /* ---------------------------------------------------------
        CONSTRUCTOR
    --------------------------------------------------------- */
  /**
   * Create an unlocked mutex.
   */
  public constructor() {
    this.mutex_ = new SharedTimedMutex(this);
  }

  /* ---------------------------------------------------------
        LOCK & UNLOCK
    --------------------------------------------------------- */
  /**
   * @inheritDoc
   */
  public lock(): Promise<void> {
    return this.mutex_.lock();
  }

  /**
   * @inheritDoc
   */
  public try_lock(): Promise<boolean> {
    return this.mutex_.try_lock();
  }

  /**
   * @inheritDoc
   */
  public unlock(): Promise<void> {
    return this.mutex_.unlock();
  }

  /* ---------------------------------------------------------
        TIMED LOCK
    --------------------------------------------------------- */
  /**
   * @inheritDoc
   */
  public try_lock_for(ms: number): Promise<boolean> {
    return this.mutex_.try_lock_for(ms);
  }

  /**
   * @inheritDoc
   */
  public try_lock_until(at: Date): Promise<boolean> {
    return this.mutex_.try_lock_until(at);
  }
}
