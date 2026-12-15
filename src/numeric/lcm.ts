//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { gcd } from "./gcd";

/**
 * Return the nonnegative least common multiple of two integers. The result is
 * zero when either operand is zero.
 */
export function lcm(x: number, y: number): number {
  if (x === 0 || y === 0) return 0;
  return Math.abs((x / gcd(x, y)) * y);
}
