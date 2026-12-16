//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { gcd } from "./gcd";

/**
 * Compute the least common multiple of two integers.
 *
 * Both operands must be finite. The call never returns when neither operand
 * is `0` and either is `NaN` or infinite.
 *
 * @param x First integer.
 * @param y Second integer.
 * @returns The nonnegative least common multiple, `0` when either operand is
 * `0`.
 */
export function lcm(x: number, y: number): number {
  if (x === 0 || y === 0) return 0;
  return Math.abs((x / gcd(x, y)) * y);
}
