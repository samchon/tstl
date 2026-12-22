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
import { Clock } from "../internal/thread/Clock";
import { _Set_timer } from "../internal/thread/_Set_timer";
import { _Steady_clock } from "../internal/thread/_Steady_clock";
import { _System_clock } from "../internal/thread/_System_clock";

/**
 * Counting semaphore with `max()` permits.
 *
 * Port of C++ `std::counting_semaphore`. Every permit is available at
 * construction, where C++ takes the initial count as a constructor argument.
 * Waiting acquisitions are granted in arrival order.
 *
 * A timed acquisition waits in the queue until a release grants it or its
 * deadline passes. A nonpositive timeout or past deadline acts like
 * `try_acquire()`. A timed acquisition that times out leaves the queue.
 *
 * @template Max Type of the permit count, such as a numeric literal type.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class Semaphore<Max extends number = number> {
  /**
   * Functions that resolve the waiting acquisitions, in arrival order. Each
   * takes whether the acquisition was granted.
   */
  private queue_: List<(granted: boolean) => void>;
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
      if (this._Try_acquire()) resolve();
      else this.queue_.push_back(() => resolve());
    });
  }

  /**
   * Try to acquire one permit without waiting.
   *
   * @returns Promise resolving to `true` when a permit is acquired, or `false`
   * when none is available.
   */
  public async try_acquire(): Promise<boolean> {
    return this._Try_acquire();
  }

  /**
   * Try to acquire one permit, waiting at most `ms` milliseconds.
   *
   * The wait runs on timers against a steady clock. A nonpositive or `NaN`
   * `ms` does not wait, and an infinite `ms` waits without a limit.
   *
   * @param ms Maximum wait in milliseconds.
   * @returns Promise resolving to `true` when a permit is acquired in time, or
   * `false` when the time elapses first.
   */
  public try_acquire_for(ms: number): Promise<boolean> {
    return this._Try_acquire_until(_Steady_clock() + ms, _Steady_clock);
  }

  /**
   * Try to acquire one permit, waiting until `at` at most.
   *
   * The wait lasts until the system clock reaches `at`, also when that clock
   * is set back. A forward change takes effect at the next timer only, where
   * C++ follows it at once. A past `at` or an invalid `Date` does not wait.
   *
   * @param at Deadline on the system clock.
   * @returns Promise resolving to `true` when a permit is acquired in time, or
   * `false` when the deadline passes first.
   */
  public try_acquire_until(at: Date): Promise<boolean> {
    return this._Try_acquire_until(at.getTime(), _System_clock);
  }

  /**
   * Acquire one permit if one is available.
   *
   * @returns Whether the permit was acquired.
   */
  private _Try_acquire(): boolean {
    if (this.acquiring_ >= this.max_) return false;

    ++this.acquiring_;
    return true;
  }

  /**
   * Acquire one permit, waiting in the queue until `deadline` at most.
   *
   * @param deadline Deadline on `clock`.
   * @param clock Clock that measures the deadline.
   * @returns Promise resolving to `true` when a permit is acquired in time, or
   * `false` when the deadline passes first.
   */
  private async _Try_acquire_until(
    deadline: number,
    clock: Clock,
  ): Promise<boolean> {
    if (this._Try_acquire()) return true;
    if (!(deadline > clock())) return false;

    return await new Promise<boolean>((resolve) => {
      const it: List.Iterator<(granted: boolean) => void> = this.queue_.insert(
        this.queue_.end(),
        (granted) => {
          cancel();
          resolve(granted);
        },
      );

      // GIVE UP AT THE DEADLINE, UNLESS A RELEASE CANCELS THE TIMER
      const cancel: () => void = _Set_timer(deadline, clock, () =>
        this._Cancel(it),
      );
    });
  }

  /* ---------------------------------------------------------
        RELEASES
    --------------------------------------------------------- */
  /**
   * Release `n` permits.
   *
   * Each released permit passes to the oldest waiting acquisition, if any.
   * The call throws by rejecting the returned promise.
   *
   * @param n Number of permits to release, an integer from `0` to the number
   * of acquired permits. A `NaN` `n`, or a fractional `n` within that range,
   * passes the checks and corrupts the count of acquired permits. Defaults to
   * `1`.
   * @throws {@link InvalidArgument} when `n` is less than `0`.
   * @throws {@link OutOfRange} when `n` exceeds the number of acquired permits.
   */
  public async release(n: number = 1): Promise<void> {
    //----
    // VALIDATION
    //----
    if (n < 0)
      throw new InvalidArgument(
        `Error on std.Semaphore.release(): parametric n is less than 0 -> (n = ${n}).`,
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
    this.acquiring_ -= n;
    while (!this.queue_.empty() && this._Try_acquire()) {
      const resolver: (granted: boolean) => void = this.queue_.front();
      this.queue_.pop_front();
      resolver(true);
    }
  }

  /**
   * Pop a timed acquisition whose time elapsed and resolve it to `false`.
   *
   * @param it Queue position of the acquisition.
   */
  private _Cancel(it: List.Iterator<(granted: boolean) => void>): void {
    // POP THE LISTENER
    this.queue_.erase(it);

    // RETURNS FAILURE
    it.value(false);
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
     * The wait runs on timers against a steady clock. A nonpositive or `NaN`
     * `ms` does not wait, and an infinite `ms` waits without a limit.
     *
     * @param ms Maximum wait in milliseconds.
     * @returns Promise resolving to `true` when a permit is acquired in time,
     * or `false` when the time elapses first.
     */
    public try_lock_for(ms: number): Promise<boolean> {
      return this.semahpore_.try_acquire_for(ms);
    }
    /**
     * Try to acquire one permit, waiting until `at` at most.
     *
     * The wait lasts until the system clock reaches `at`, also when that clock
     * is set back. A forward change takes effect at the next timer only, where
     * C++ follows it at once. A past `at` or an invalid `Date` does not wait.
     *
     * @param at Deadline on the system clock.
     * @returns Promise resolving to `true` when a permit is acquired in time,
     * or `false` when the deadline passes first.
     */
    public try_lock_until(at: Date): Promise<boolean> {
      return this.semahpore_.try_acquire_until(at);
    }
  }
}
