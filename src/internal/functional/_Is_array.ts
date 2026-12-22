//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================

/**
 * Test whether a value is an array.
 *
 * Accepts an array of another realm, which `instanceof Array` rejects, and an
 * object that inherits from `Array.prototype`, which `Array.isArray()`
 * rejects.
 *
 * @param value Value to test.
 */
export function _Is_array(value: unknown): value is any[] {
  return value instanceof Array || Array.isArray(value);
}
