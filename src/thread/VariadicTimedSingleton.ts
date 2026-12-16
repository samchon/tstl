//================================================================
/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { HashMap } from "../container/HashMap";
import { hash } from "../functional/hash";
import { equal } from "../ranges/algorithm/equal";
import { TimedSingleton } from "./TimedSingleton";

/**
 * Lazily constructed values that expire, one for each distinct argument list.
 *
 * No entry is ever removed. An expired value stays referenced until a call
 * with its argument list constructs a new one, and the map grows by one entry
 * for each distinct argument list.
 *
 * Measures the expiration on the system clock through `Date.now()`, so a
 * change of the clock moves the expiration of a stored value.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class VariadicTimedSingleton<T, Args extends any[]> {
  /**
   * Lifetime of a value in milliseconds.
   */
  private readonly interval_: number;
  /**
   * Factory that constructs the value of an argument list.
   */
  private readonly closure_: (...args: Args) => T;
  /**
   * Timed singleton of each argument list.
   */
  private readonly dict_: HashMap<Args, TimedSingleton<T, Args>>;

  /**
   * Create a singleton whose values expire after `interval` milliseconds.
   *
   * @param interval Lifetime of a value in milliseconds. A `NaN` interval
   * keeps each value forever.
   * @param closure Factory that constructs the value of an argument list.
   * @param hasher Hash function of argument lists. Defaults to {@link hash} of
   * the elements.
   * @param pred Equality of argument lists. Defaults to comparing lists of the
   * same length element by element with {@link equal_to}.
   */
  public constructor(
    interval: number,
    closure: (...args: Args) => T,
    hasher: (args: Args) => number = (args) => hash(...args),
    pred: (x: Args, y: Args) => boolean = equal,
  ) {
    this.interval_ = interval;
    this.closure_ = closure;
    this.dict_ = new HashMap(hasher, pred);
  }

  /**
   * Get the value of `args`, constructing it when none is valid.
   *
   * Constructs on the first call with an argument list and on each call at or
   * after the expiration of its value. A value expires `interval` milliseconds
   * after the call reads the clock, which it does after finding the argument
   * list and before calling the factory. A call from the factory with an equal
   * argument list, made before that expiration, returns the previous value of
   * that list, which is `null` before its first construction; with an
   * `interval` of 0 or less, or once the expiration has passed, it constructs
   * again instead. When the factory throws, the error
   * propagates and the next call with an equal argument list constructs again.
   *
   * @param args Argument list that selects the value and is passed to the
   * factory.
   */
  public get(...args: Args): T {
    let it: HashMap.Iterator<Args, TimedSingleton<T, Args>> = this.dict_.find(
      args,
    );
    if (it.equals(this.dict_.end())) {
      const singleton: TimedSingleton<T, Args> = new TimedSingleton(
        this.interval_,
        this.closure_,
      );
      it = this.dict_.emplace(args, singleton).first;
    }
    return it.second.get(...args);
  }
}
