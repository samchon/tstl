//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { HashMap } from "../container/HashMap";
import { hash } from "../functional/hash";
import { equal } from "../ranges/algorithm/equal";
import { Singleton } from "./Singleton";

/**
 * Lazily constructed values, one for each distinct argument list.
 *
 * @author Jeongho Nam - https://github.comm/samchon
 */
export class VariadicSingleton<T, Args extends any[]> {
  /**
   * Factory that constructs the value of an argument list.
   */
  private readonly closure_: (...args: Args) => T;
  /**
   * Singleton of each argument list.
   */
  private readonly dict_: HashMap<Args, Singleton<T, Args>>;

  /**
   * Create a singleton that constructs the value of each argument list once.
   *
   * @param closure Factory that constructs the value of an argument list.
   * @param hashFunc Hash function of argument lists. Defaults to {@link hash}
   * of the elements.
   * @param pred Equality of argument lists. Defaults to comparing lists of the
   * same length element by element with {@link equal_to}.
   */
  public constructor(
    closure: (...args: Args) => T,
    hashFunc: (args: Args) => number = (args) => hash(...args),
    pred: (x: Args, y: Args) => boolean = equal,
  ) {
    this.closure_ = closure;
    this.dict_ = new HashMap(hashFunc, pred);
  }

  /**
   * Get the value of `args`, constructing it on the first call with them.
   *
   * When the factory throws, the error propagates and the next call with an
   * equal argument list constructs again.
   *
   * @param args Argument list that selects the value and is passed to the
   * factory.
   */
  public get(...args: Args): T {
    let it: HashMap.Iterator<Args, Singleton<T, Args>> = this.dict_.find(args);
    if (it.equals(this.dict_.end()))
      it = this.dict_.emplace(args, new Singleton(this.closure_)).first;
    return it.second.get(...args);
  }
}
