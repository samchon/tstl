//================================================================
/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
/**
 * Container that can report whether it has elements.
 */
export interface IEmpty {
  /**
   * Test whether the container has no elements.
   */
  empty(): boolean;
}
