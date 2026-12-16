//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { LogicError } from "./LogicError";

/**
 * Exception for a length beyond the maximum that an object supports.
 *
 * Port of C++ `std::length_error`.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class LengthError extends LogicError {
  /**
   * Create an exception with a message.
   *
   * @param message Explanatory text that `what()` returns.
   */
  public constructor(message: string) {
    super(message);
  }
}
