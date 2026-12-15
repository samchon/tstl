//================================================================
/**
 * @packageDocumentation
 * @module std
 */
//================================================================

/**
 * Test whether both operands are truthy.
 *
 * @param x Left operand.
 * @param y Right operand.
 */
export function logical_and<T>(x: T, y: T): boolean {
  return !!x && !!y;
}
