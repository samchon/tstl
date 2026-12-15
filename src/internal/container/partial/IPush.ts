//================================================================
/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
export interface IPush<T> {
  /**
   * Append the supplied elements in argument order.
   *
   * @param items Elements to append.
   * @returns The size after appending.
   */
  push(...items: T[]): number;
}
