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
   * A sequence appends them at the back, and an associative container inserts
   * each at the position of its key.
   *
   * @param items Elements to insert.
   * @returns The number of elements after the insertion.
   */
  push(...items: T[]): number;
}
