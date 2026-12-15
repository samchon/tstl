/**
 * Caches one lazily constructed value and refreshes it on the first `get()`
 * after the interval elapses.
 *
 * @template T Type of the value to be lazy-constructed
 * @author Jeongho Nam - https://github.com/samchon
 */
export class TimedSingleton<T, Args extends any[] = []> {
  private readonly interval_: number;
  private readonly closure_: (...args: Args) => T;
  private expired_at_: number;
  private value_: T;

  /**
   * Create a timed cache with a lazy factory.
   *
   * @param interval Cache lifetime in milliseconds.
   * @param closure Factory called on the first access and after expiration.
   */
  public constructor(interval: number, closure: (...args: Args) => T) {
    this.interval_ = interval;
    this.closure_ = closure;
    this.value_ = null!;
    this.expired_at_ = 0;
  }

  /**
   * Return the cached value, refreshing it with the supplied arguments if the
   * cache has expired.
   *
   * @returns The cached or newly constructed value.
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
