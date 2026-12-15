//================================================================
/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
/**
 * Mode of a lock request.
 */
export const enum AccessType {
  /**
   * Exclusive request.
   */
  WRITE,
  /**
   * Shared request.
   */
  READ,
}
