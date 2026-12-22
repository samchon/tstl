//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { HashMap } from "../container/HashMap";
import { hash } from "../functional/hash";
import { equal } from "../ranges/algorithm/equal";
import { MutableSingleton } from "./MutableSingleton";

/**
 * Lazily loaded asynchronous values, one for each distinct argument list.
 *
 * Each argument list has its own {@link MutableSingleton}, so operations on
 * different argument lists do not wait for each other. As in
 * {@link MutableSingleton}, a `get()` that finds no value requests its load
 * only after its read.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class VariadicMutableSingleton<T, Args extends any[]> {
  /**
   * Factory that loads the value of an argument list.
   *
   * @hidden
   */
  private readonly closure_: (...args: Args) => Promise<T>;

  /**
   * Singleton of each argument list.
   *
   * @hidden
   */
  private readonly dict_: HashMap<Args, MutableSingleton<T, Args>>;

  /* ---------------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------------- */
  /**
   * Create a singleton that loads the value of each argument list on demand.
   *
   * @param closure Factory that loads the value of an argument list.
   * @param hashFunc Hash function of argument lists. Defaults to {@link hash}
   * of the elements.
   * @param pred Equality of argument lists. Defaults to comparing lists of the
   * same length element by element with {@link equal_to}.
   */
  public constructor(
    closure: (...args: Args) => Promise<T>,
    hashFunc: (args: Args) => number = (args) => hash(...args),
    pred: (x: Args, y: Args) => boolean = equal,
  ) {
    this.closure_ = closure;
    this.dict_ = new HashMap(hashFunc, pred);
  }

  /**
   * Store a value for an argument list without calling the factory.
   *
   * Waits for the reads, loads and writes of the argument list requested
   * earlier.
   *
   * @param items Argument list followed by the value to store.
   */
  public set(...items: [...Args, T]): Promise<void> {
    // SLICING DROPS THE TUPLE TYPE
    const args: Args = items.slice(0, items.length - 1) as Args;
    const value: T = items[items.length - 1];

    return this._Get_singleton(args).set(value);
  }

  /**
   * Load the value of `args` again and store it.
   *
   * Waits for the reads, loads and writes of `args` requested earlier. When
   * the factory rejects, the stored value stays unchanged and the returned
   * promise rejects with the error.
   *
   * @param args Argument list that selects the value and is passed to the
   * factory.
   * @returns Promise resolving to the loaded value.
   */
  public reload(...args: Args): Promise<T> {
    return this._Get_singleton(args).reload(...args);
  }

  /**
   * Discard the values of every argument list.
   *
   * Runs at once, without waiting for the reads, loads and writes requested
   * earlier. Those still settle their promises, but the values they load or
   * store are not kept. A later `get()` loads again, even while an earlier load
   * of the same argument list still runs.
   */
  public clear(): Promise<void>;
  /**
   * Discard the value of `args`, so the next `get()` with them loads it again.
   *
   * Waits for the reads, loads and writes of `args` requested earlier. An empty
   * `args` discards the values of every argument list at once, as `clear()`
   * does.
   *
   * @param args Argument list whose value to discard.
   */
  public clear(...args: Args): Promise<void>;
  public async clear(...args: Args): Promise<void> {
    if (args.length === 0) this.dict_.clear();
    else await this._Find_singleton(args)?.clear();
  }

  /* ---------------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------------- */
  /**
   * Get the value of `args`, loading it when none is stored.
   *
   * Waits for the loads and writes of `args` requested earlier. Concurrent
   * calls with equal argument lists call the factory once and the others
   * receive its value. When the factory rejects, that call rejects with the
   * error and the next waiting `get()` that finds no value loads again.
   *
   * @param args Argument list that selects the value and is passed to the
   * factory.
   * @returns Promise resolving to the stored or loaded value.
   */
  public get(...args: Args): Promise<T> {
    return this._Get_singleton(args).get(...args);
  }

  /**
   * Test whether a value is stored for `args`.
   *
   * Waits for the loads and writes of `args` requested earlier.
   *
   * @param args Argument list that selects the value.
   */
  public async is_loaded(...args: Args): Promise<boolean> {
    return (await this._Find_singleton(args)?.is_loaded()) ?? false;
  }

  /**
   * Find the singleton of `args`.
   *
   * @param args Argument list that selects the singleton.
   * @returns The singleton, or `undefined` when none was created.
   *
   * @hidden
   */
  private _Find_singleton(args: Args): MutableSingleton<T, Args> | undefined {
    const it: HashMap.Iterator<
      Args,
      MutableSingleton<T, Args>
    > = this.dict_.find(args);
    return it.equals(this.dict_.end()) ? undefined : it.second;
  }

  /**
   * Get the singleton of `args`, creating it when absent.
   *
   * @param args Argument list that selects the singleton.
   *
   * @hidden
   */
  private _Get_singleton(args: Args): MutableSingleton<T, Args> {
    return (
      this._Find_singleton(args) ??
      this.dict_.emplace(args, new MutableSingleton(this.closure_)).first.second
    );
  }
}
