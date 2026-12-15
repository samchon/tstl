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
 * Defines the messages and condition mappings for related error codes.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export abstract class ErrorCategory {
  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Initialize the base error category.
   */
  public constructor() {}

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get the category's identifying name.
   */
  public abstract name(): string;

  /**
   * Get the message for the given numeric error code.
   *
   * @param val Numeric error code in this category.
   * @returns The message defined by this category.
   */
  public abstract message(val: number): string;

  /* ---------------------------------------------------------
        OPERATORS
    --------------------------------------------------------- */
  /**
   * Map an error code in this category to its default error condition.
   *
   * @param val Numeric error code in this category.
   * @returns The condition associated with the given code.
   */
  public default_error_condition(val: number): ErrorCondition {
    return new ErrorCondition(val, this);
  }

  /**
   * Test whether an error code and condition represent the same error.
   *
   * @param val_code Identifier of an error code.
   * @param cond An error condition.
   * @returns Whether this category considers the code and condition equivalent.
   */
  public equivalent(val_code: number, cond: ErrorCondition): boolean;

  /**
   * Test whether an error code and condition represent the same error.
   *
   * @param code An error code.
   * @param val_cond Numeric error condition.
   * @returns Whether this category considers the code and condition equivalent.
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

function _Is_code_value(
  args:
    | [val_code: number, cond: ErrorCondition]
    | [code: ErrorCode, val_cond: number],
): args is [val_code: number, cond: ErrorCondition] {
  return args[1] instanceof ErrorCondition;
}
