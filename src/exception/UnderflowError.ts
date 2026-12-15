//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { RuntimeError } from "./RuntimeError";

/**
 * Exception for an arithmetic underflow.
 *
 * Port of C++ `std::underflow_error`.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class UnderflowError extends RuntimeError {
  /**
   * Create an exception with a message.
   *
   * @param message Explanatory text that `what()` returns.
   */
  public constructor(message: string) {
    super(message);
  }
}
