//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ConditionVariable } from "./ConditionVariable";

/**
 * Single-use counter that resolves its waiters when it reaches zero.
 *
 * Port of C++ `std::latch`. The counter can drop below zero, where C++ makes
 * it a precondition violation; a counter at or below zero counts as reached.
 * `wait_for()` and `wait_until()` extend the C++ interface. The static
 * `max()` of C++ is absent.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class Latch {
  /**
   * Condition variable that resolves the waiters.
   */
  private cv_: ConditionVariable;
  /**
   * Arrivals still missing.
   */
  private count_: number;

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create a latch whose counter starts at `size`.
   *
   * @param size Number of arrivals that resolves the waiters.
   */
  public constructor(size: number) {
    this.cv_ = new ConditionVariable();
    this.count_ = size;
  }

  /* ---------------------------------------------------------
        WAIT FUNCTIONS
    --------------------------------------------------------- */
  /**
   * Wait until the counter reaches zero.
   */
  public async wait(): Promise<void> {
    if (!this._Try_wait()) await this.cv_.wait();
  }

  /**
   * Test whether the counter has reached zero, without waiting.
   *
   * @returns Promise resolving to `true` when the counter is zero or below.
   */
  public async try_wait(): Promise<boolean> {
    return this._Try_wait();
  }

  /**
   * Wait until the counter reaches zero, for at most `ms` milliseconds.
   *
   * The wait runs on a `setTimeout()` timer. A nonpositive, infinite or `NaN`
   * `ms` ends it on the next timer turn, and so does an `ms` above `2^31 - 1`
   * in Node.js, where browsers wrap such an `ms` to a signed 32-bit integer.
   * In browsers too, an `ms` that takes `Date.now() + ms` past `8.64e15`, the
   * end of the `Date` range, ends the wait on the next timer turn.
   *
   * @param ms Maximum wait in milliseconds, from `0` to `2^31 - 1`.
   * @returns Promise resolving to `true` when the counter reaches zero in
   * time, or `false` on timeout.
   */
  public async wait_for(ms: number): Promise<boolean> {
    if (this._Try_wait()) return true;
    else return await this.cv_.wait_for(ms);
  }

  /**
   * Wait until the counter reaches zero, until `at` at most.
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
   * @returns Promise resolving to `true` when the counter reaches zero in
   * time, or `false` when the deadline passes first.
   */
  public async wait_until(at: Date): Promise<boolean> {
    if (this._Try_wait()) return true;
    else return await this.cv_.wait_until(at);
  }

  /**
   * Test whether the counter is zero or below.
   */
  private _Try_wait(): boolean {
    return this.count_ <= 0;
  }

  /* -----------------------------------------------------------
        ARRIVAL FUNCTIONS
    ----------------------------------------------------------- */
  /**
   * Decrease the counter by `n`.
   *
   * When the counter reaches zero, the call resolves every waiter.
   *
   * @param n Number of arrivals to register, nonnegative. Defaults to `1`.
   */
  public async count_down(n: number = 1): Promise<void> {
    this.count_ -= n;
    if (this._Try_wait()) await this.cv_.notify_all();
  }

  /**
   * Decrease the counter by `n` and wait until it reaches zero.
   *
   * @param n Number of arrivals to register, nonnegative. Defaults to `1`.
   */
  public async arrive_and_wait(n: number = 1): Promise<void> {
    await this.count_down(n);
    await this.wait();
  }
}
