//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ErrorCategory } from "./ErrorCategory";
import { ErrorCode } from "./ErrorCode";
import { RuntimeError } from "./RuntimeError";

/**
 * Exception that carries an {@link ErrorCode}.
 *
 * Port of C++ `std::system_error`. `what()` returns the message passed to the
 * constructor, without the message of the error code.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class SystemError extends RuntimeError {
  /**
   * Error code that the exception carries.
   */
  protected code_: ErrorCode;

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create the exception from an error code.
   *
   * @param code Error code to carry.
   * @param message Explanatory text that `what()` returns. Defaults to the
   * empty string.
   */
  public constructor(code: ErrorCode, message?: string);

  /**
   * Create the exception from an error value and its category.
   *
   * @param val Error value.
   * @param category Category that defines the value.
   * @param message Explanatory text that `what()` returns. Defaults to the
   * empty string.
   */
  public constructor(val: number, category: ErrorCategory, message?: string);

  public constructor(
    ...args:
      | [code: ErrorCode, message?: string]
      | [val: number, category: ErrorCategory, message?: string]
  ) {
    // AN OMITTED MESSAGE STAYS THE EMPTY STRING
    super("");

    if (_Is_value_category(args)) {
      this.code_ = new ErrorCode(args[0], args[1]);
      if (args[2] !== undefined) this.message = args[2];
    } else {
      this.code_ = args[0];
      if (args[1] !== undefined) this.message = args[1];
    }
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get the error code that the exception carries.
   */
  public code(): ErrorCode {
    return this.code_;
  }

  /**
   * Convert the exception to a plain object for `JSON.stringify()`.
   *
   * @returns An object with the `name`, `message` and `stack` of the exception
   * and the JSON form of its error code as `code`.
   */
  public toJSON(): object {
    return {
      ...super.toJSON(),
      code: this.code_.toJSON(),
    };
  }
}

/**
 * Test whether the constructor received an error value and a category.
 *
 * @param args Arguments of the constructor.
 */
function _Is_value_category(
  args:
    | [code: ErrorCode, message?: string]
    | [val: number, category: ErrorCategory, message?: string],
): args is [val: number, category: ErrorCategory, message?: string] {
  return args.length >= 2 && typeof args[0].valueOf() === "number";
}
