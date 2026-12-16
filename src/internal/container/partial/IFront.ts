//================================================================
/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
/**
 * Sequence that can read and replace its first element.
 */
export interface IFront<T> {
  /**
   * Get the first element.
   *
   * The container must be nonempty.
   */
  front(): T;

  /**
   * Replace the first element.
   *
   * The container must be nonempty.
   *
   * @param val New value of the first element.
   */
  front(val: T): void;
}
