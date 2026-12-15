//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================

/**
 * Return the nonnegative greatest common divisor of two integers. The result
 * is zero when both operands are zero.
 */
export function gcd(x: number, y: number): number {
  y = y.valueOf(); // `Number` to `number`
  while (y !== 0) [x, y] = [y, x % y];

  return Math.abs(x);
}
