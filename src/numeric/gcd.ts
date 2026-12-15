//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================

/**
 * Compute the greatest common divisor of two integers.
 *
 * Both operands must be finite. The call never returns when `y` is not `0`
 * and either operand is `NaN` or infinite, except that `x = 0` with an
 * infinite `y` gives `Infinity`.
 *
 * @param x First integer.
 * @param y Second integer.
 * @returns The nonnegative greatest common divisor, `0` when both operands are
 * `0`.
 */
export function gcd(x: number, y: number): number {
  y = y.valueOf(); // `Number` to `number`
  while (y !== 0) [x, y] = [y, x % y];

  return Math.abs(x);
}
