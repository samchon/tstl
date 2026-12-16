//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { RuntimeError } from "./RuntimeError";

/**
 * Exception for a result outside the range of its type.
 *
 * Port of C++ `std::range_error`. It is a different class from the JavaScript
 * `RangeError`.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class RangeError extends RuntimeError {
  /**
   * Create an exception with a message.
   *
   * @param message Explanatory text that `what()` returns.
   */
  public constructor(message: string) {
    super(message);
  }
}
