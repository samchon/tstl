//================================================================
/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { HashMap } from "../container/HashMap";
import { hash } from "../functional/hash";
import { equal } from "../ranges/algorithm/equal";

/**
 * Lazily constructed values that expire, one for each distinct argument list.
 *
 * Before it stores a new argument list, once the stored lists reach the bucket
 * count of their hash map, it removes every list whose value has expired and
 * rebuilds the buckets for twice the lists that remain. A list removed this
 * way is stored again on its next call, as on its first.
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
   * Value and expiration of each argument list.
   */
  private readonly dict_: HashMap<Args, _IEntry<T>>;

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
   * that list, which is `null` before its first construction and after its
   * removal; with an `interval` of 0 or less, or once the expiration has
   * passed, it constructs again instead. When the factory throws, the error
   * propagates and the next call with an equal argument list constructs again.
   *
   * @param args Argument list that selects the value and is passed to the
   * factory.
   */
  public get(...args: Args): T {
    let it: HashMap.Iterator<Args, _IEntry<T>> = this.dict_.find(args);
    if (it.equals(this.dict_.end())) {
      _Remove_expired(this.dict_);
      it = this.dict_.emplace(args, { value: null!, expired_at: 0 }).first;
    }

    const entry: _IEntry<T> = it.second;
    if (Date.now() >= entry.expired_at) {
      // A CALL FROM THE FACTORY FINDS THE NEW EXPIRATION AND THE OLD VALUE
      const expired_at: number = entry.expired_at;
      entry.expired_at = Date.now() + this.interval_;
      try {
        entry.value = this.closure_(...args);
      } catch (error) {
        // A THROWING FACTORY LEAVES THE VALUE EXPIRED, SO THE NEXT CALL RETRIES
        entry.expired_at = expired_at;
        throw error;
      }
    }
    return entry.value;
  }
}

/**
 * Value of an argument list and its expiration.
 */
interface _IEntry<T> {
  /**
   * Last constructed value; `null` before the first construction.
   */
  value: T;

  /**
   * Time at which the value expires, in `Date.now()` milliseconds.
   */
  expired_at: number;
}

/**
 * Remove the expired entries once they fill the buckets of `dict`.
 *
 * Rebuilds the buckets for twice the remaining entries, so the next removal
 * waits for at least as many insertions as entries remain, and each insertion
 * pays amortized constant time for the removals.
 *
 * @param dict Entries of the argument lists.
 */
function _Remove_expired<Args, T>(dict: HashMap<Args, _IEntry<T>>): void {
  if (dict.size() < dict.bucket_count() * dict.max_load_factor()) return;

  const now: number = Date.now();
  let it: HashMap.Iterator<Args, _IEntry<T>> = dict.begin();
  while (!it.equals(dict.end()))
    if (now >= it.second.expired_at) it = dict.erase(it);
    else it = it.next();
  dict.rehash(2 * dict.size());
}
