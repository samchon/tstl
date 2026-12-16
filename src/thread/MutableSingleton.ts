//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { SharedLock } from "./SharedLock";
import { SharedMutex } from "./SharedMutex";
import { UniqueLock } from "./UniqueLock";

/**
 * Lazily loaded asynchronous value that can be replaced, reloaded or cleared.
 *
 * Reads share a {@link SharedMutex}, and loads and writes hold it exclusively,
 * so each load or write runs alone. A `get()` that finds no value requests its
 * load only after its read, so the reads, loads and writes requested in between
 * run before that load. The load is skipped when a value is stored by the time
 * it runs. A load whose factory rejects stores nothing.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class MutableSingleton<T, Args extends any[] = []> {
  /**
   * Factory that loads the value.
   *
   * @hidden
   */
  private readonly closure_: (...args: Args) => Promise<T>;

  /**
   * Mutex that orders the reads, loads and writes.
   *
   * @hidden
   */
  private readonly mutex_: SharedMutex;

  /**
   * Stored value, or the `NOT_MOUNTED_YET` sentinel when none is stored.
   *
   * @hidden
   */
  private value_: T | object;

  /* ---------------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------------- */
  /**
   * Create a singleton that stores no value yet.
   *
   * @param closure Factory that loads the value.
   */
  public constructor(closure: (...args: Args) => Promise<T>) {
    this.closure_ = closure;
    this.mutex_ = new SharedMutex();
    this.value_ = NOT_MOUNTED_YET;
  }

  /**
   * Load the value again with `args` and store it.
   *
   * Waits for the reads, loads and writes requested earlier. When the factory
   * rejects, the stored value stays unchanged and the returned promise
   * rejects with the error.
   *
   * @param args Arguments for the factory.
   * @returns Promise resolving to the loaded value.
   */
  public async reload(...args: Args): Promise<T> {
    // THE LOCKED CLOSURE ASSIGNS IT BEFORE THE LOCK RESOLVES
    let output!: T;
    await UniqueLock.lock(this.mutex_, async () => {
      output = await this.closure_(...args);
      this.value_ = output;
    });
    return output;
  }

  /**
   * Store `value` without calling the factory.
   *
   * Waits for the reads, loads and writes requested earlier.
   *
   * @param value Value to store.
   */
  public async set(value: T): Promise<void> {
    await UniqueLock.lock(this.mutex_, () => {
      this.value_ = value;
    });
  }

  /**
   * Discard the stored value, so the next `get()` loads it again.
   *
   * Waits for the reads, loads and writes requested earlier.
   */
  public async clear(): Promise<void> {
    await UniqueLock.lock(this.mutex_, () => {
      this.value_ = NOT_MOUNTED_YET;
    });
  }

  /* ---------------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------------- */
  /**
   * Get the value, loading it with `args` when none is stored.
   *
   * Waits for the loads and writes requested earlier. Concurrent calls on a
   * singleton without a value call the factory once and the others receive its
   * value. When the factory rejects, that call rejects with the error and the
   * next waiting `get()` that finds no value loads again.
   *
   * @param args Arguments for the factory; ignored while a value is stored.
   * @returns Promise resolving to the stored or loaded value.
   */
  public async get(...args: Args): Promise<T> {
    let output: T | object = NOT_MOUNTED_YET;
    await SharedLock.lock(this.mutex_, async () => {
      output = this.value_;
    });

    if (output === NOT_MOUNTED_YET)
      await UniqueLock.lock(this.mutex_, async () => {
        // COULD BE COMPLETED DURING WAITING
        if (this.value_ !== NOT_MOUNTED_YET) {
          output = this.value_;
          return;
        }

        // CALL THE LAZY-CONSTRUCTOR
        output = await this.closure_(...args);
        this.value_ = output;
      });
    return output as T;
  }

  /**
   * Test whether a value is stored.
   *
   * Waits for the loads and writes requested earlier.
   */
  public async is_loaded(): Promise<boolean> {
    let loaded: boolean = false;
    await SharedLock.lock(this.mutex_, async () => {
      loaded = this.value_ !== NOT_MOUNTED_YET;
    });
    return loaded;
  }
}

/**
 * Sentinel marking a singleton that stores no value.
 *
 * @hidden
 */
const NOT_MOUNTED_YET: object = {};
