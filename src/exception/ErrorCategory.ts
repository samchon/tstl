//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { equal_to } from "../functional/equal_to";
import { ErrorCode } from "./ErrorCode";
import { ErrorCondition } from "./ErrorCondition";

/**
 * Base class of the error categories, which name and describe error values.
 *
 * Port of C++ `std::error_category`. Operations that compare categories use
 * {@link equal_to}.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export abstract class ErrorCategory {
  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create the category.
   */
  public constructor() {}

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get the name of the category.
   */
  public abstract name(): string;

  /**
   * Get the message for an error value of this category.
   *
   * @param val Error value of this category.
   */
  public abstract message(val: number): string;

  /* ---------------------------------------------------------
        OPERATORS
    --------------------------------------------------------- */
  /**
   * Map an error value of this category to an error condition.
   *
   * The default returns the condition of this category with the same value.
   *
   * @param val Error value of this category.
   */
  public default_error_condition(val: number): ErrorCondition {
    return new ErrorCondition(val, this);
  }

  /**
   * Test whether an error value of this category matches a condition.
   *
   * The default compares `default_error_condition(val_code)` with `cond` by
   * category and value.
   *
   * @param val_code Error value of this category.
   * @param cond Condition to compare.
   */
  public equivalent(val_code: number, cond: ErrorCondition): boolean;

  /**
   * Test whether an error code matches a condition value of this category.
   *
   * The default tests whether `code` belongs to this category and has the
   * value `val_cond`.
   *
   * @param code Error code to compare.
   * @param val_cond Condition value of this category.
   */
  public equivalent(code: ErrorCode, val_cond: number): boolean;

  public equivalent(
    ...args:
      | [val_code: number, cond: ErrorCondition]
      | [code: ErrorCode, val_cond: number]
  ): boolean {
    if (_Is_code_value(args)) {
      const [val_code, cond]: [val_code: number, cond: ErrorCondition] = args;

      // CONDITIONS ARE EQUAL BY CATEGORY AND VALUE, NOT BY REFERENCE
      const own: ErrorCondition = this.default_error_condition(val_code);
      return (
        equal_to(own.category(), cond.category()) &&
        own.value() === cond.value()
      );
    } else {
      const [code, val_cond]: [code: ErrorCode, val_cond: number] = args;
      return (
        equal_to<ErrorCategory>(this, code.category()) &&
        code.value() === val_cond
      );
    }
  }
}

/**
 * Test whether `equivalent()` received an error value and a condition.
 *
 * @param args Arguments of `equivalent()`.
 */
function _Is_code_value(
  args:
    | [val_code: number, cond: ErrorCondition]
    | [code: ErrorCode, val_cond: number],
): args is [val_code: number, cond: ErrorCondition] {
  return args[1] instanceof ErrorCondition;
}
