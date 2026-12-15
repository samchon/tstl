//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { LogicError } from "./LogicError";

/**
 * Exception for an index, position or argument outside its valid range.
 *
 * Port of C++ `std::out_of_range`.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class OutOfRange extends LogicError {
  /**
   * Create an exception with a message.
   *
   * @param message Explanatory text that `what()` returns.
   */
  public constructor(message: string) {
    super(message);
  }
}
