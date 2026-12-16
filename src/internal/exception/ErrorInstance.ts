//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { ErrorCategory } from "../../exception/ErrorCategory";

/**
 * Error value with the category that defines it.
 *
 * Base class of {@link ErrorCode} and {@link ErrorCondition}.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export abstract class ErrorInstance {
  /**
   * Category that defines the value; `null` when none is assigned.
   */
  protected category_!: ErrorCategory;
  /**
   * Error value.
   */
  protected value_!: number;

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create an instance with value `0` and no category.
   */
  public constructor();

  /**
   * Create an instance from a value and its category.
   *
   * @param val Error value.
   * @param category Category that defines the value.
   */
  public constructor(val: number, category: ErrorCategory);

  public constructor(val: number = 0, category: ErrorCategory | null = null) {
    this.assign(val, category!);
  }

  /**
   * Replace the value and its category.
   *
   * @param val Error value.
   * @param category Category that defines the value.
   */
  public assign(val: number, category: ErrorCategory): void {
    this.category_ = category;
    this.value_ = val;
  }

  /**
   * Set the value to `0`, keeping the category.
   *
   * C++ also resets the category: `std::error_code::clear()` to
   * `std::system_category()` and `std::error_condition::clear()` to
   * `std::generic_category()`.
   */
  public clear(): void {
    this.value_ = 0;
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get the category that defines the value.
   *
   * @returns The category, or `null` when none is assigned.
   */
  public category(): ErrorCategory {
    return this.category_;
  }

  /**
   * Get the error value.
   */
  public value(): number {
    return this.value_;
  }

  /**
   * Get the message that the category gives for the value.
   *
   * Throws a native `TypeError` when no category is assigned.
   */
  public message(): string {
    return this.category_.message(this.value_);
  }

  /* ---------------------------------------------------------
        OPERATORS
    --------------------------------------------------------- */
  /**
   * Test whether the value is nonzero.
   */
  public to_bool(): boolean {
    return this.value_ !== 0;
  }

  /**
   * Convert the instance to a plain object for `JSON.stringify()`.
   *
   * @returns An empty object when no category is assigned. Otherwise, an
   * object with the `value`, the `message` and the category name under the
   * key `cateogory`.
   */
  public toJSON(): object {
    if (this.category_ === null) return {};
    else
      return {
        cateogory: this.category_.name(),
        value: this.value(),
        message: this.message(),
      };
  }
}
