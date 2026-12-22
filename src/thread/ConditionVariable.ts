//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { List } from "../container/List";
import { Clock } from "../internal/thread/Clock";
import { _Set_timer } from "../internal/thread/_Set_timer";
import { _Steady_clock } from "../internal/thread/_Steady_clock";
import { _System_clock } from "../internal/thread/_System_clock";

/**
 * Condition variable whose waits return promises.
 *
 * Port of C++ `std::condition_variable`. A wait takes no lock, where C++
 * releases a mutex for the duration of the wait and reacquires it before
 * returning. `notify_one()` resolves the oldest waiter. A wait never ends
 * spuriously.
 *
 * A predicate can return a promise, and a notification can arrive before that
 * promise settles. The wait then evaluates the predicate again instead of
 * missing the notification, which the mutex of C++ rules out.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class ConditionVariable {
  /**
   * Functions that resolve the waiters, in arrival order. Each takes `true`
   * for a notification.
   */
  private resolvers_: List<(notified: boolean) => void>;

  /**
   * Number of notifications so far.
   */
  private notifications_: number;

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create a condition variable with no waiters.
   */
  public constructor() {
    this.resolvers_ = new List();
    this.notifications_ = 0;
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

    for (;;) {
      const satisfied: boolean | Promise<boolean> = predicator();
      const ticket: number = this.notifications_;
      if (await satisfied) return;

      // A NOTIFICATION DURING THE EVALUATION ENDS THE WAIT BEFORE IT STARTS
      if (ticket === this.notifications_) await this._Wait();
    }
  }

  /**
   * Wait for a notification for at most `ms` milliseconds.
   *
   * The wait runs on `setTimeout()` timers against a steady clock, so a change
   * of the system clock does not affect it. A nonpositive or `NaN` `ms` ends it
   * on the next timer turn without taking a notification. An infinite `ms`
   * waits without a limit.
   *
   * @param ms Maximum wait in milliseconds.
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
   * The deadline is fixed when the call starts, on a steady clock that no
   * change of the system clock affects. A nonpositive or `NaN` `ms` ends the
   * first wait on the next timer turn. An infinite `ms` waits without a limit.
   *
   * @param ms Maximum wait in milliseconds.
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
    return this._Wait_until(_Steady_clock() + ms, _Steady_clock, predicator);
  }

  /**
   * Wait for a notification until `at` at most.
   *
   * The wait runs on `setTimeout()` timers. It lasts until the system clock
   * reaches `at`, also when that clock is set back. A forward change takes
   * effect at the next timer only, where C++ follows it at once. A past `at` or
   * an invalid `Date` ends the wait on the next timer turn without taking a
   * notification.
   *
   * @param at Deadline on the system clock.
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
   * The waits run on `setTimeout()` timers. They last until the system clock
   * reaches `at`, also when that clock is set back. A forward change takes
   * effect at the next timer or wait only, where C++ follows it at once. A past
   * `at` or an invalid `Date` ends the first wait on the next timer turn.
   *
   * @param at Deadline on the system clock.
   * @param predicator Condition that ends the wait.
   * @returns Promise resolving to the last result of `predicator`.
   */
  public wait_until(
    at: Date,
    predicator: ConditionVariable.Predicator,
  ): Promise<boolean>;

  public wait_until(
    at: Date,
    predicator?: ConditionVariable.Predicator,
  ): Promise<boolean> {
    return this._Wait_until(at.getTime(), _System_clock, predicator);
  }

  /**
   * Queue a waiter that resolves on its notification.
   */
  private _Wait(): Promise<void> {
    return new Promise((resolve) => {
      this.resolvers_.push_back(() => resolve());
    });
  }

  /**
   * Wait for a notification or `predicator` until `deadline`.
   *
   * @param deadline Deadline on `clock`.
   * @param clock Clock that measures the deadline.
   * @param predicator Condition that ends the wait. Any notification ends it
   * when omitted.
   * @returns Promise resolving to the last result of `predicator`, or without
   * it, to whether a notification arrived.
   */
  private async _Wait_until(
    deadline: number,
    clock: Clock,
    predicator?: ConditionVariable.Predicator,
  ): Promise<boolean> {
    if (!predicator) return await this._Wait_once(deadline, clock);

    for (;;) {
      const satisfied: boolean | Promise<boolean> = predicator();
      const ticket: number = this.notifications_;
      if (await satisfied) return true;

      // A NOTIFICATION DURING THE EVALUATION ENDS THE WAIT BEFORE IT STARTS,
      // BUT NOT PAST THE DEADLINE, OR A STREAM OF THEM WOULD KEEP THE CALL
      if (ticket !== this.notifications_ && deadline > clock()) continue;
      if (!(await this._Wait_once(deadline, clock))) return await predicator();
    }
  }

  /**
   * Queue a waiter that resolves on its notification or at `deadline`.
   *
   * Queues nothing when the deadline has passed, so the call takes no
   * notification from another waiter.
   *
   * @param deadline Deadline on `clock`.
   * @param clock Clock that measures the deadline.
   * @returns Promise resolving to `true` when notified, or `false` when the
   * deadline passes first.
   */
  private _Wait_once(deadline: number, clock: Clock): Promise<boolean> {
    return new Promise((resolve) => {
      if (!(deadline > clock())) {
        _Set_timer(deadline, clock, () => resolve(false));
        return;
      }

      const it: List.Iterator<(notified: boolean) => void> =
        this.resolvers_.insert(this.resolvers_.end(), (notified) => {
          cancel();
          resolve(notified);
        });

      // LEAVE THE QUEUE AT THE DEADLINE, UNLESS A NOTIFICATION CANCELS IT
      const cancel: () => void = _Set_timer(deadline, clock, () => {
        this.resolvers_.erase(it);
        resolve(false);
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
    ++this.notifications_;
    if (this.resolvers_.empty()) return;

    const resolver: (notified: boolean) => void = this.resolvers_.front();
    this.resolvers_.pop_front();
    resolver(true);
  }

  /**
   * Resolve every waiter queued at the time of the call.
   */
  public async notify_all(): Promise<void> {
    ++this.notifications_;

    const resolvers: List<(notified: boolean) => void> = this.resolvers_;
    this.resolvers_ = new List();
    for (const resolver of resolvers) resolver(true);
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
