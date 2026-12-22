//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================

/**
 * Test whether a value is an object or a function.
 *
 * Unlike `instanceof Object`, accepts an object of another realm and one
 * without a prototype.
 *
 * @param value Value to test.
 */
export function _Is_object(value: unknown): value is object {
  return (
    (typeof value === "object" && value !== null) || typeof value === "function"
  );
}
