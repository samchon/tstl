//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { Exception } from "./Exception";

/**
 * Base class of the exceptions for errors detectable only during execution.
 *
 * Port of C++ `std::runtime_error`.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class RuntimeError extends Exception {
  /**
   * Create an exception with a message.
   *
   * @param message Explanatory text that `what()` returns.
   */
  public constructor(message: string) {
    super(message);
  }
}
