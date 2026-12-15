//================================================================
/**
 * @packageDocumentation
 * @module std
 */
//================================================================

/**
 * Lazily constructed value that is created once and reused.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class Singleton<T, Args extends any[] = []> {
  /**
   * Factory that constructs the value.
   */
  private readonly closure_: (...args: Args) => T;
  /**
   * Constructed value, or the `NOT_MOUNTED_YET` sentinel before construction.
   */
  private value_: T | object;

  /**
   * Create a singleton that constructs its value on the first `get()`.
   *
   * @param closure Factory that constructs the value.
   */
  public constructor(closure: (...args: Args) => T) {
    this.closure_ = closure;
    this.value_ = NOT_MOUNTED_YET;
  }

  /**
   * Get the value, constructing it with `args` on the first call.
   *
   * Later calls return the stored value and ignore their arguments. When the
   * factory throws, the error propagates and the next call constructs again.
   *
   * @param args Arguments for the factory.
   */
  public get(...args: Args): T {
    if (this.value_ === NOT_MOUNTED_YET) this.value_ = this.closure_(...args);
    return this.value_ as T;
  }
}

/**
 * Sentinel marking a value that is not constructed yet.
 */
const NOT_MOUNTED_YET: object = {};
