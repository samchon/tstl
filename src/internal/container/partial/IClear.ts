//================================================================
/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
/**
 * Container that can erase every element.
 */
export interface IClear {
  /**
   * Erase every element.
   *
   * Invalidates the iterators to the erased elements.
   */
  clear(): void;
}
