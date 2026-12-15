//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { LogicError } from "./LogicError";

/**
 * Exception for an argument outside the domain of a mathematical function.
 *
 * Port of C++ `std::domain_error`.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class DomainError extends LogicError {
  /**
   * Create an exception with a message.
   *
   * @param message Explanatory text that `what()` returns.
   */
  public constructor(message: string) {
    super(message);
  }
}
