//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ITimedLockable } from "../base/thread/ITimedLockable";
import { List } from "../container/List";
import { InvalidArgument } from "../exception/InvalidArgument";
import { OutOfRange } from "../exception/OutOfRange";
import { LockType } from "../internal/thread/LockType";
import { sleep_for } from "./sleep_for";

/**
 * Counting semaphore with `max()` permits.
 *
 * Port of C++ `std::counting_semaphore`. Every permit is available at
 * construction, where C++ takes the initial count as a constructor argument.
 * Waiting acquisitions are granted in arrival order.
 *
 * A timed acquisition waits in the queue until a release grants it or a
 * `setTimeout()` timer fires. A nonpositive timeout or past deadline keeps the
 * acquisition queued until the next timer turn, and the call resolves to `true`
 * when a release grants it before then. C++ instead makes a nonpositive timeout
 * or past deadline act like `try_acquire()`. A timed acquisition that times out
 * leaves the queue.
 *
 * @template Max Type of the permit count, such as a numeric literal type.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class Semaphore<Max extends number = number> {
  /**
   * Waiting acquisitions in arrival order.
   */
  private queue_: List<IResolver>;
  /**
   * Number of acquired permits.
   */
  private acquiring_: number;
  /**
   * Number of permits.
   */
  private max_: Max;

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create a semaphore with every permit available.
   *
   * @param max Number of permits; a nonnegative integer.
   */
  public constructor(max: Max) {
    this.queue_ = new List();

    this.acquiring_ = 0;
    this.max_ = max;
  }

  /**
   * Get the number of permits.
   */
  public max(): Max {
    return this.max_;
  }

  /* ---------------------------------------------------------
        ACQUIRANCES
    --------------------------------------------------------- */
  /**
   * Acquire one permit, waiting while none is available.
   *
   * The returned promise resolves when the caller holds the permit. Return it
   * with `release()`.
   */
  public acquire(): Promise<void> {
    return new Promise((resolve) => {
      if (this.acquiring_ < this.max_) {
        ++this.acquiring_;
        resolve();
      } else {
        this.queue_.push_back({
          handler: resolve,
          lockType: LockType.HOLD,
        });
      }
    });
  }

  /**
   * Try to acquire one permit without waiting.
   *
   * @returns Promise resolving to `true` when a permit is acquired, or `false`
   * when none is available.
   */
  public async try_acquire(): Promise<boolean> {
    // ALL OR NOTHING
    if (this.acquiring_ < this.max_) {
      ++this.acquiring_;
      return true;
    } else return false;
  }

  /**
   * Try to acquire one permit, waiting at most `ms` milliseconds.
   *
   * The wait runs on a `setTimeout()` timer. A nonpositive, infinite or `NaN`
   * `ms` ends it on the next timer turn, and so does an `ms` above `2^31 - 1`
   * in Node.js, where browsers wrap such an `ms` to a signed 32-bit integer.
   *
   * @param ms Maximum wait in milliseconds, from `0` to `2^31 - 1`.
   * @returns Promise resolving to `true` when a permit is acquired in time, or
   * `false` when the time elapses first.
   */
  public async try_acquire_for(ms: number): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      if (this.acquiring_ < this.max_) {
        ++this.acquiring_;
        resolve(true);
      } else {
        // RESERVE ACQUIRE
        const it: List.Iterator<IResolver> = this.queue_.insert(
          this.queue_.end(),
          {
            handler: resolve,
            lockType: LockType.KNOCK,
          },
        );

        // AUTOMATIC RELEASE AFTER TIMEOUT
        void sleep_for(ms).then(() => {
          // NOT YET POPPED BY A RELEASE, THEN CANCEL
          if (it.erased_ !== true) this._Cancel(it);
        });
      }
    });
  }

  /**
   * Try to acquire one permit, waiting until `at` at most.
   *
   * The wait runs on a `setTimeout()` timer for the delay from the call to
   * `at`, so a later change of the system clock does not move the deadline,
   * where C++ follows the change. A past `at` or an invalid `Date` ends the
   * wait on the next timer turn, and so does an `at` more than `2^31 - 1` ms
   * after the call in Node.js, where browsers wrap that delay to a signed
   * 32-bit integer.
   *
   * @param at Deadline on the system clock, at most `2^31 - 1` ms after the
   * call.
   * @returns Promise resolving to `true` when a permit is acquired in time, or
   * `false` when the deadline passes first.
   */
  public try_acquire_until(at: Date): Promise<boolean> {
    // COMPUTE MILLISECONDS TO WAIT
    const now: Date = new Date();
    const ms: number = at.getTime() - now.getTime();

    return this.try_acquire_for(ms);
  }

  /* ---------------------------------------------------------
        RELEASES
    --------------------------------------------------------- */
  /**
   * Release `n` permits.
   *
   * Each released permit passes to the oldest waiting acquisition, if any.
   * C++ accepts `n` equal to `0` as no operation; TSTL rejects it. The call
   * throws by rejecting the returned promise.
   *
   * @param n Number of permits to release, an integer from `1` to the number
   * of acquired permits. A `NaN` `n`, or a fractional `n` within that range,
   * passes the checks and corrupts the count of acquired permits. Defaults to
   * `1`.
   * @throws {@link InvalidArgument} when `n` is less than `1`.
   * @throws {@link OutOfRange} when `n` exceeds the number of acquired permits.
   */
  public async release(n: number = 1): Promise<void> {
    //----
    // VALIDATION
    //----
    if (n < 1)
      throw new InvalidArgument(
        `Error on std.Semaphore.release(): parametric n is less than 1 -> (n = ${n}).`,
      );
    else if (n > this.max_)
      throw new OutOfRange(
        `Error on std.Semaphore.release(): parametric n is greater than max -> (n = ${n}, max = ${this.max_}).`,
      );
    else if (n > this.acquiring_)
      throw new OutOfRange(
        `Error on std.Semaphore.release(): parametric n is greater than acquiring -> (n = ${n}, acquiring = ${this.acquiring_}).`,
      );

    //----
    // RELEASE
    //----
    const resolverList: IResolver[] = [];
    while (!this.queue_.empty() && resolverList.length < n) {
      resolverList.push(this.queue_.front());
      this.queue_.pop_front();
    }

    // COMPUTE REMAINED ACQUIRANCES
    this.acquiring_ -= n - resolverList.length;

    // CALL HANDLERS
    for (const resolver of resolverList)
      if (resolver.lockType === LockType.HOLD) resolver.handler();
      else resolver.handler(true);
  }

  /**
   * Pop a timed acquisition whose time elapsed and resolve it to `false`.
   *
   * @param it Queue position of the acquisition.
   */
  private _Cancel(it: List.Iterator<IResolver>): void {
    // POP THE LISTENER
    this.queue_.erase(it);

    // RETURNS FAILURE
    it.value.handler(false);
  }
}

/**
 * Counting semaphore with `max()` permits.
 */
export namespace Semaphore {
  /**
   * Adapt a semaphore to a timed lock that takes one permit per acquisition.
   *
   * Up to as many callers as `semaphore` has permits can hold the returned lock
   * at once. Its `unlock()` throws {@link OutOfRange} by rejecting its promise
   * when no permit is acquired.
   *
   * @param semaphore Semaphore whose permits the lock takes.
   * @returns A lock whose operations acquire and release one permit.
   */
  export function get_lockable<
    SemaphoreT extends Pick<
      Semaphore,
      | "acquire"
      | "try_acquire"
      | "try_acquire_for"
      | "try_acquire_until"
      | "release"
    >,
  >(semaphore: SemaphoreT): ITimedLockable {
    return new Lockable(semaphore);
  }

  /**
   * Timed lock that takes one permit of a semaphore per acquisition.
   *
   * @internal
   */
  export class Lockable<
    SemaphoreT extends Pick<
      Semaphore,
      | "acquire"
      | "try_acquire"
      | "try_acquire_for"
      | "try_acquire_until"
      | "release"
    >,
  > implements ITimedLockable
  {
    /**
     * Semaphore whose permits the lock takes.
     */
    private semahpore_: SemaphoreT;

    /**
     * Create a lock over the permits of `semaphore`.
     *
     * @param semaphore Semaphore whose permits the lock takes.
     */
    public constructor(semaphore: SemaphoreT) {
      this.semahpore_ = semaphore;
    }
    /**
     * Acquire one permit, waiting while none is available.
     */
    public lock(): Promise<void> {
      return this.semahpore_.acquire();
    }
    /**
     * Release one permit.
     *
     * The call throws by rejecting the returned promise.
     *
     * @throws {@link OutOfRange} when no permit is acquired.
     */
    public unlock(): Promise<void> {
      return this.semahpore_.release();
    }

    /**
     * Try to acquire one permit without waiting.
     *
     * @returns Promise resolving to `true` when a permit is acquired, or
     * `false` when none is available.
     */
    public try_lock(): Promise<boolean> {
      return this.semahpore_.try_acquire();
    }
    /**
     * Try to acquire one permit, waiting at most `ms` milliseconds.
     *
     * The wait runs on a `setTimeout()` timer. A nonpositive, infinite or `NaN`
     * `ms` ends it on the next timer turn, and so does an `ms` above `2^31 - 1`
     * in Node.js, where browsers wrap such an `ms` to a signed 32-bit integer.
     *
     * @param ms Maximum wait in milliseconds, from `0` to `2^31 - 1`.
     * @returns Promise resolving to `true` when a permit is acquired in time,
     * or `false` when the time elapses first.
     */
    public try_lock_for(ms: number): Promise<boolean> {
      return this.semahpore_.try_acquire_for(ms);
    }
    /**
     * Try to acquire one permit, waiting until `at` at most.
     *
     * The wait runs on a `setTimeout()` timer for the delay from the call to
     * `at`, so a later change of the system clock does not move the deadline,
     * where C++ follows the change. A past `at` or an invalid `Date` ends the
     * wait on the next timer turn, and so does an `at` more than `2^31 - 1` ms
     * after the call in Node.js, where browsers wrap that delay to a signed
     * 32-bit integer.
     *
     * @param at Deadline on the system clock, at most `2^31 - 1` ms after the
     * call.
     * @returns Promise resolving to `true` when a permit is acquired in time,
     * or `false` when the deadline passes first.
     */
    public try_lock_until(at: Date): Promise<boolean> {
      return this.semahpore_.try_acquire_until(at);
    }
  }
}

/**
 * Queue entry of a waiting acquisition.
 *
 * A release calls `handler()` of an untimed acquisition (`LockType.HOLD`) and
 * `handler(true)` of a timed one (`LockType.KNOCK`).
 */
type IResolver =
  | { handler: () => void; lockType: LockType.HOLD }
  | { handler: (success: boolean) => void; lockType: LockType.KNOCK };
