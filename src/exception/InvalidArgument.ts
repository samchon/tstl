//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { LogicError } from "./LogicError";

/**
 * Exception for an invalid argument.
 *
 * Port of C++ `std::invalid_argument`.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class InvalidArgument extends LogicError {
  /**
   * Create an exception with a message.
   *
   * @param message Explanatory text that `what()` returns.
   */
  public constructor(message: string) {
    super(message);
  }
}
