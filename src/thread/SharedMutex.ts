//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ISharedLockable } from "../base/thread/ISharedLockable";
import { SharedTimedMutex } from "./SharedTimedMutex";

/**
 * Mutex with exclusive and shared modes.
 *
 * Port of C++ `std::shared_mutex`. Requests are granted in arrival order. A
 * waiting exclusive request makes every later shared request wait.
 * Consecutive shared requests at the head of the queue acquire together.
 *
 * The mutex records no owner. Any caller can release a held lock, where C++
 * requires the owning thread. A request from a caller that already holds a
 * lock is granted or queued like any other request, where C++ leaves it
 * undefined.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class SharedMutex implements ISharedLockable {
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
        WRITE LOCK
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
        READ LOCK
    --------------------------------------------------------- */
  /**
   * Acquire a shared lock, waiting while an exclusive request holds or waits.
   *
   * The returned promise resolves when the caller holds the lock. Release it
   * with `unlock_shared()`.
   */
  public lock_shared(): Promise<void> {
    return this.mutex_.lock_shared();
  }

  /**
   * Try to acquire a shared lock without waiting.
   *
   * @returns Promise resolving to `true` when the lock is acquired, or `false`
   * when an exclusive request holds or waits.
   */
  public try_lock_shared(): Promise<boolean> {
    return this.mutex_.try_lock_shared();
  }

  /**
   * @inheritDoc
   */
  public unlock_shared(): Promise<void> {
    return this.mutex_.unlock_shared();
  }
}
