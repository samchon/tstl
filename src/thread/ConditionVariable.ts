//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { List } from "../container/List";
import { LockType } from "../internal/thread/LockType";
import { sleep_until } from "./sleep_until";

/**
 * Condition variable whose waits return promises.
 *
 * Port of C++ `std::condition_variable`. A wait takes no lock, where C++
 * releases a mutex for the duration of the wait and reacquires it before
 * returning. `notify_one()` resolves the oldest waiter. A wait never ends
 * spuriously.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class ConditionVariable {
  /**
   * Waiters in arrival order.
   */
  private resolvers_: List<IResolver>;

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create a condition variable with no waiters.
   */
  public constructor() {
    this.resolvers_ = new List();
  }

  /* ---------------------------------------------------------
        WAIT FUNCTIONS
    --------------------------------------------------------- */
  /**
   * Wait for a notification.
   */
  public wait(): Promise<void>;

  /**
   * Wait until `predicator` returns `true`.
   *
   * Evaluates `predicator` before the first wait and after each notification,
   * so the call resolves without waiting when it already returns `true`.
   *
   * @param predicator Condition that ends the wait.
   */
  public wait(predicator: ConditionVariable.Predicator): Promise<void>;

  public async wait(predicator?: ConditionVariable.Predicator): Promise<void> {
    if (!predicator) return await this._Wait();

    while (!(await predicator())) await this._Wait();
  }

  /**
   * Wait for a notification for at most `ms` milliseconds.
   *
   * The wait runs on a `setTimeout()` timer. A nonpositive, infinite or `NaN`
   * `ms` ends it on the next timer turn, and so does an `ms` above `2^31 - 1`
   * in Node.js, where browsers wrap such an `ms` to a signed 32-bit integer.
   * A notification before that turn resolves the call to `true`, where C++
   * returns `std::cv_status::timeout` for a nonpositive `ms`.
   *
   * @param ms Maximum wait in milliseconds, from `0` to `2^31 - 1`.
   * @returns Promise resolving to `true` when notified, or `false` on timeout.
   * C++ returns `std::cv_status` instead.
   */
  public wait_for(ms: number): Promise<boolean>;

  /**
   * Wait until `predicator` returns `true`, for at most `ms` milliseconds.
   *
   * Evaluates `predicator` before the first wait, after each notification and
   * once more on timeout.
   *
   * The call converts `ms` to a deadline on the system clock. Each wait starts
   * after an evaluation of `predicator` that returns `false` and runs on a
   * `setTimeout()` timer until that deadline, so a change of the clock takes
   * effect when a wait starts, where C++ measures `ms` on a steady clock.
   *
   * A nonpositive, infinite or `NaN` `ms` ends a wait on the next timer turn,
   * and so does a deadline more than `2^31 - 1` ms after the start of a wait
   * in Node.js, where browsers wrap that delay to a signed 32-bit integer.
   *
   * @param ms Maximum wait in milliseconds, from `0` to `2^31 - 1`.
   * @param predicator Condition that ends the wait.
   * @returns Promise resolving to the last result of `predicator`.
   */
  public wait_for(
    ms: number,
    predicator: ConditionVariable.Predicator,
  ): Promise<boolean>;

  public wait_for(
    ms: number,
    predicator?: ConditionVariable.Predicator,
  ): Promise<boolean> {
    const at: Date = new Date(Date.now() + ms);
    return predicator ? this.wait_until(at, predicator) : this.wait_until(at);
  }

  /**
   * Wait for a notification until `at` at most.
   *
   * The wait runs on a `setTimeout()` timer for the delay from the call to
   * `at`, so a later change of the system clock does not move the deadline,
   * where C++ follows the change. A past `at` or an invalid `Date` ends the
   * wait on the next timer turn, and so does an `at` more than `2^31 - 1` ms
   * after the call in Node.js, where browsers wrap that delay to a signed
   * 32-bit integer. A notification before that turn resolves the call to
   * `true`, where C++ returns `std::cv_status::timeout` for a past `at`.
   *
   * @param at Deadline on the system clock, at most `2^31 - 1` ms after the
   * call.
   * @returns Promise resolving to `true` when notified, or `false` when the
   * deadline passes first. C++ returns `std::cv_status` instead.
   */
  public wait_until(at: Date): Promise<boolean>;

  /**
   * Wait until `predicator` returns `true`, until `at` at most.
   *
   * Evaluates `predicator` before the first wait, after each notification and
   * once more when the deadline passes.
   *
   * Each wait runs on a `setTimeout()` timer for the delay from its start to
   * `at`. A wait starts after each evaluation of `predicator` that returns
   * `false`, so a change of the system clock takes effect only then, where C++
   * follows every change. A past `at` or an invalid `Date` ends a wait on the
   * next timer turn, and so does an `at` more than `2^31 - 1` ms after the
   * start of a wait in Node.js, where browsers wrap that delay to a signed
   * 32-bit integer.
   *
   * @param at Deadline on the system clock, at most `2^31 - 1` ms after the
   * call.
   * @param predicator Condition that ends the wait.
   * @returns Promise resolving to the last result of `predicator`.
   */
  public wait_until(
    at: Date,
    predicator: ConditionVariable.Predicator,
  ): Promise<boolean>;

  public async wait_until(
    at: Date,
    predicator?: ConditionVariable.Predicator,
  ): Promise<boolean> {
    if (!predicator) return await this._Wait_until(at);

    while (!(await predicator()))
      if (!(await this._Wait_until(at))) return await predicator();

    return true;
  }

  /**
   * Queue a waiter that resolves on its notification.
   */
  private _Wait(): Promise<void> {
    return new Promise((resolve) => {
      this.resolvers_.push_back({
        handler: resolve,
        lockType: LockType.HOLD,
      });
    });
  }

  /**
   * Queue a waiter that resolves on its notification or at `at`.
   *
   * @param at Deadline on the system clock.
   * @returns Promise resolving to `true` when notified, or `false` when the
   * deadline passes first.
   */
  private _Wait_until(at: Date): Promise<boolean> {
    return new Promise<boolean>((resolve) => {
      const it: List.Iterator<IResolver> = this.resolvers_.insert(
        this.resolvers_.end(),
        {
          handler: resolve,
          lockType: LockType.KNOCK,
        },
      );

      // AUTOMATIC UNLOCK
      void sleep_until(at).then(() => {
        if (it.erased_ === true) return;

        // DO UNLOCK
        this.resolvers_.erase(it); // POP THE LISTENER
        resolve(false); // RETURN FAILURE
      });
    });
  }

  /* ---------------------------------------------------------
        NOTIFIERS
    --------------------------------------------------------- */
  /**
   * Resolve the oldest waiter, if any.
   */
  public async notify_one(): Promise<void> {
    // NOTHING TO NOTIFY
    if (this.resolvers_.empty()) return;

    // POP THE 1ST RESOLVER
    const it: List.Iterator<IResolver> = this.resolvers_.begin();
    this.resolvers_.erase(it);

    // CALL ITS HANDLER
    if (it.value.lockType === LockType.HOLD) it.value.handler();
    else it.value.handler(true);
  }

  /**
   * Resolve every waiter queued at the time of the call.
   */
  public async notify_all(): Promise<void> {
    // NOTHING TO NOTIFY
    if (this.resolvers_.empty()) return;

    // POP RESOLVERS
    const resolverList: IResolver[] = this.resolvers_.toJSON();
    // Timed waiters use the erased flag to tell that they were notified.
    this.resolvers_.erase(this.resolvers_.begin(), this.resolvers_.end());

    // ITERATE RESOLVERS
    for (const resolver of resolverList)
      if (resolver.lockType === LockType.HOLD) resolver.handler();
      else resolver.handler(true);
  }
}

/**
 * Condition variable whose waits return promises.
 */
export namespace ConditionVariable {
  /**
   * Condition that ends a wait when it returns or resolves to `true`.
   */
  export type Predicator = () => boolean | Promise<boolean>;
}

/**
 * Queue entry of a waiter.
 *
 * A notification calls `handler()` of an untimed waiter (`LockType.HOLD`) and
 * `handler(true)` of a timed one (`LockType.KNOCK`).
 */
type IResolver =
  | { handler: () => void; lockType: LockType.HOLD }
  | { handler: (success: boolean) => void; lockType: LockType.KNOCK };
