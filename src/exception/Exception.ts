//================================================================
/**
 * @packageDocumentation
 * @module std
 */
//================================================================
/**
 * Base class of the exception classes of TSTL.
 *
 * Port of C++ `std::exception`, extending the JavaScript `Error`. The
 * constructor takes the message that `what()` returns, where C++ takes no
 * argument.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class Exception extends Error {
  /* ---------------------------------------------------------
        CONSTRUCTOR
    --------------------------------------------------------- */
  /**
   * Create an exception with a message.
   *
   * @param message Explanatory text that `what()` returns.
   */
  public constructor(message: string) {
    super(message);
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Name of the class that constructed the exception.
   */
  public get name(): string {
    return this.constructor.name;
  }

  /**
   * Get the explanatory text.
   *
   * @returns The `message` of the exception.
   */
  public what(): string {
    return this.message;
  }

  /**
   * Convert the exception to a plain object for `JSON.stringify()`.
   *
   * @returns An object with the `name`, `message` and `stack` of the exception.
   */
  public toJSON(): object {
    return {
      name: this.name,
      message: this.message,
      stack: this.stack,
    };
  }
}
