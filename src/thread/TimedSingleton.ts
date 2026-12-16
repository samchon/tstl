//================================================================
/**
 * @packageDocumentation
 * @module std
 */
//================================================================

/**
 * Lazily constructed value that is constructed again after it expires.
 *
 * Measures the expiration on the system clock through `Date.now()`, so a
 * change of the clock moves the expiration of a stored value.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class TimedSingleton<T, Args extends any[] = []> {
  /**
   * Lifetime of a value in milliseconds.
   */
  private readonly interval_: number;
  /**
   * Factory that constructs the value.
   */
  private readonly closure_: (...args: Args) => T;
  /**
   * Time at which the value expires, in `Date.now()` milliseconds.
   */
  private expired_at_: number;
  /**
   * Last constructed value; `null` before the first construction.
   */
  private value_: T;

  /**
   * Create a singleton whose values expire after `interval` milliseconds.
   *
   * @param interval Lifetime of a value in milliseconds. A `NaN` interval
   * keeps the first value forever.
   * @param closure Factory that constructs the value.
   */
  public constructor(interval: number, closure: (...args: Args) => T) {
    this.interval_ = interval;
    this.closure_ = closure;
    this.value_ = null!;
    this.expired_at_ = 0;
  }

  /**
   * Get the value, constructing it with `args` when none is valid.
   *
   * Constructs on the first call and on each call at or after the expiration
   * time. A value expires `interval` milliseconds after the start of the call
   * that constructs it, so the time the factory takes counts toward its
   * lifetime. When the factory throws, the error propagates and the next call
   * constructs again.
   *
   * @param args Arguments for the factory; ignored while the value is valid.
   */
  public get(...args: Args): T {
    const now: number = Date.now();
    if (now >= this.expired_at_) {
      // A THROWING FACTORY LEAVES THE CACHE EXPIRED, SO THE NEXT CALL RETRIES
      this.value_ = this.closure_(...args);
      this.expired_at_ = now + this.interval_;
    }
    return this.value_;
  }
}
