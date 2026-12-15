//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ConditionVariable } from "./ConditionVariable";

/**
 * Reusable barrier that resolves its waiters each time a phase completes.
 *
 * Port of C++ `std::barrier` without a completion function or arrival tokens.
 * A phase completes when its expected number of arrivals is registered, and
 * the count then restarts for the next phase. `wait_for()` and `wait_until()`
 * extend the C++ interface. The static `max()` of C++ is absent.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class Barrier {
  /**
   * Condition variable that resolves the waiters of a phase.
   */
  private cv_: ConditionVariable;

  /**
   * Number of arrivals that completes a phase.
   */
  private size_: number;
  /**
   * Arrivals still missing in the current phase.
   */
  private count_: number;

  /**
   * Create a barrier that expects `size` arrivals per phase.
   *
   * @param size Number of arrivals that completes a phase; positive.
   */
  public constructor(size: number) {
    this.cv_ = new ConditionVariable();

    this.size_ = size;
    this.count_ = size;
  }

  /* ---------------------------------------------------------
        WAIT FUNCTIONS
    --------------------------------------------------------- */
  /**
   * Wait for the current phase to complete.
   *
   * Registers no arrival. C++ instead waits for the phase of an arrival token.
   */
  public wait(): Promise<void> {
    return this.cv_.wait();
  }

  /**
   * Wait for the current phase to complete, for at most `ms` milliseconds.
   *
   * Registers no arrival.
   *
   * The wait runs on a `setTimeout()` timer. A nonpositive, infinite or `NaN`
   * `ms` ends it on the next timer turn, and so does an `ms` above `2^31 - 1`
   * in Node.js, where browsers wrap such an `ms` to a signed 32-bit integer.
   * In browsers too, an `ms` that takes `Date.now() + ms` past `8.64e15`, the
   * end of the `Date` range, ends the wait on the next timer turn.
   *
   * @param ms Maximum wait in milliseconds, from `0` to `2^31 - 1`.
   * @returns Promise resolving to `true` when the phase completes in time, or
   * `false` on timeout.
   */
  public wait_for(ms: number): Promise<boolean> {
    return this.cv_.wait_for(ms);
  }

  /**
   * Wait for the current phase to complete, until `at` at most.
   *
   * Registers no arrival.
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
   * @returns Promise resolving to `true` when the phase completes in time, or
   * `false` when the deadline passes first.
   */
  public wait_until(at: Date): Promise<boolean> {
    return this.cv_.wait_until(at);
  }

  /* ---------------------------------------------------------
        ARRIVAL FUNCTIONS
    --------------------------------------------------------- */
  /**
   * Register `n` arrivals in the current phase without waiting.
   *
   * When the arrivals reach the expected count, the call resolves every
   * current waiter and starts the next phase. Arrivals beyond the expected
   * count are discarded, where C++ makes them undefined behavior. C++ returns
   * an arrival token; TSTL returns none.
   *
   * @param n Number of arrivals; positive. Defaults to `1`.
   */
  public async arrive(n: number = 1): Promise<void> {
    this.count_ -= n;
    if (this.count_ > 0) return;

    this.count_ = this.size_;
    await this.cv_.notify_all();
  }

  /**
   * Register one arrival and wait for the current phase to complete.
   */
  public async arrive_and_wait(): Promise<void> {
    const waiting: Promise<void> = this.wait();
    await this.arrive();
    await waiting;
  }

  /**
   * Register one arrival and expect one arrival fewer in later phases.
   */
  public async arrive_and_drop(): Promise<void> {
    --this.size_;
    await this.arrive();
  }
}
