//================================================================
/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
/**
 * Container that can insert elements in the manner of `Array.prototype.push`.
 */
export interface IPush<T> {
  /**
   * Insert the elements in argument order.
   *
   * A sequence appends them at the back, and a set or map inserts each as its
   * single-element `insert` does.
   *
   * @param items Elements to insert.
   * @returns The number of elements after the insertion.
   */
  push(...items: T[]): number;
}
