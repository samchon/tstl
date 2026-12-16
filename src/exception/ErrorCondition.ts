//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ErrorInstance } from "../internal/exception/ErrorInstance";
import { ErrorCategory } from "./ErrorCategory";

/**
 * Portable error value with the category that defines it.
 *
 * Port of C++ `std::error_condition`. It defines no `equals()`, `less()` or
 * `hashCode()`, so {@link equal_to}, {@link less} and {@link hash} compare and
 * hash error conditions by identity, where C++ compares and hashes their
 * category and value. {@link equal_to} compares an error condition with an
 * error code by identity too, where C++ tests them with `equivalent()` of both
 * categories.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class ErrorCondition extends ErrorInstance {
  /**
   * Create an error condition with value `0` and no category.
   *
   * C++ assigns `std::generic_category()`. TSTL leaves the category `null`, so
   * `message()` throws a native `TypeError` until `assign()` sets one.
   */
  public constructor();

  /**
   * Create an error condition from a value and its category.
   *
   * @param val Error value.
   * @param category Category that defines the value.
   */
  public constructor(val: number, category: ErrorCategory);

  public constructor(val: number = 0, category: ErrorCategory | null = null) {
    super(val, category!);
  }
}
