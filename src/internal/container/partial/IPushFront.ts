//================================================================
/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
/**
 * Sequence that can insert an element at its front.
 */
export interface IPushFront<T> {
  /**
   * Insert an element at the front.
   *
   * @param val Element to insert.
   */
  push_front(val: T): void;
}
