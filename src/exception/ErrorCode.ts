//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ErrorInstance } from "../internal/exception/ErrorInstance";
import { ErrorCategory } from "./ErrorCategory";
import { ErrorCondition } from "./ErrorCondition";

/**
 * Platform-specific error value with the category that defines it.
 *
 * Port of C++ `std::error_code`. It defines no `equals()`, `less()` or
 * `hashCode()`, so {@link equal_to}, {@link less} and {@link hash} compare and
 * hash error codes by identity, where C++ compares and hashes their category
 * and value. {@link equal_to} compares an error code with an error condition by
 * identity too, where C++ tests them with `equivalent()` of both categories.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class ErrorCode extends ErrorInstance {
  /**
   * Create an error code with value `0` and no category.
   *
   * C++ assigns `std::system_category()`. TSTL leaves the category `null`, so
   * `message()` and `default_error_condition()` throw a native `TypeError`
   * until `assign()` sets one.
   */
  public constructor();

  /**
   * Create an error code from a value and its category.
   *
   * @param val Error value.
   * @param category Category that defines the value.
   */
  public constructor(val: number, category: ErrorCategory);

  public constructor(val: number = 0, category: ErrorCategory | null = null) {
    super(val, category!);
  }

  /**
   * Map the error code to an error condition through its category.
   *
   * Throws a native `TypeError` when no category is assigned.
   */
  public default_error_condition(): ErrorCondition {
    return this.category_.default_error_condition(this.value_);
  }
}
