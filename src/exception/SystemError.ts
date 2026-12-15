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
 * Runtime error that carries an `ErrorCode` with its message.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class SystemError extends RuntimeError {
  protected code_: ErrorCode;

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create the exception with the supplied error details.
   *
   * @param code An error code.
   * @param message A detailed error message.
   */
  public constructor(code: ErrorCode, message?: string);

  /**
   * Construct from references.
   *
   * @param val Identifier of an error code in *category*.
   * @param category An error category.
   * @param message A detailed error message.
   */
  public constructor(val: number, category: ErrorCategory, message?: string);

  public constructor(
    ...args:
      | [code: ErrorCode, message?: string]
      | [val: number, category: ErrorCategory, message?: string]
  ) {
    // AN OMITTED MESSAGE STAYS THE EMPTY STRING
    if (_Is_value_category(args)) {
      super(args[2] ?? "");
      this.code_ = new ErrorCode(args[0], args[1]);
    } else {
      super(args[1] ?? "");
      this.code_ = args[0];
    }
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get the stored error code.
   *
   * @returns The error code carried by the exception.
   */
  public code(): ErrorCode {
    return this.code_;
  }

  /**
   * @inheritDoc
   */
  public toJSON(): object {
    return {
      ...super.toJSON(),
      code: this.code_.toJSON(),
    };
  }
}

function _Is_value_category(
  args:
    | [code: ErrorCode, message?: string]
    | [val: number, category: ErrorCategory, message?: string],
): args is [val: number, category: ErrorCategory, message?: string] {
  return args.length >= 2 && typeof args[0].valueOf() === "number";
}
