//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
/**
 * Test whether a value is a normal double, neither zero, subnormal, infinite
 * nor `NaN`.
 *
 * @param value Value.
 */
export function _Normal(value: number): boolean {
  const magnitude: number = Math.abs(value);
  return magnitude >= Number.MIN_VALUE * 2 ** 52 && magnitude < Infinity;
}
