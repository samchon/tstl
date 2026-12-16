//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { RuntimeError } from "./RuntimeError";

/**
 * Exception for an arithmetic overflow.
 *
 * Port of C++ `std::overflow_error`.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class OverflowError extends RuntimeError {
  /**
   * Create an exception with a message.
   *
   * @param message Explanatory text that `what()` returns.
   */
  public constructor(message: string) {
    super(message);
  }
}
