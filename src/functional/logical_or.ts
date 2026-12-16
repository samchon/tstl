//================================================================
/**
 * @packageDocumentation
 * @module std
 */
//================================================================

/**
 * Test whether either operand is truthy.
 *
 * @param x Left operand.
 * @param y Right operand.
 */
export function logical_or<T>(x: T, y: T): boolean {
  return !!x || !!y;
}
