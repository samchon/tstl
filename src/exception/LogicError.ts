//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { Exception } from "./Exception";

/**
 * Base class of the exceptions for a violated precondition or invariant.
 *
 * Port of C++ `std::logic_error`.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class LogicError extends Exception {
  /**
   * Create an exception with a message.
   *
   * @param message Explanatory text that `what()` returns.
   */
  public constructor(message: string) {
    super(message);
  }
}
