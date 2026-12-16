//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ILockable } from "../base/thread/ILockable";
import { SharedTimedMutex } from "./SharedTimedMutex";

/**
 * Mutex that one caller holds at a time.
 *
 * Port of C++ `std::mutex`. Requests are granted in arrival order.
 *
 * The mutex records no owner. Any caller can release it, where C++ requires
 * the owning thread. A lock request from a caller that already holds the
 * mutex waits like any other request, where C++ leaves it undefined.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class Mutex implements ILockable {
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
}
