//================================================================
/**
 * @packageDocumentation
 * @module std
 */
//================================================================

/**
 * Compute the bitwise AND of two numbers.
 *
 * Both operands are first converted to 32-bit signed integers, as the
 * JavaScript `&` operator does.
 *
 * @param x Left operand.
 * @param y Right operand.
 */
export function bit_and(x: number, y: number): number {
  return x & y;
}
