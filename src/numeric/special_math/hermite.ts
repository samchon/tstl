//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";

/**
 * Evaluate the physicists’ Hermite polynomial of degree `n` at `x`.
 *
 * @param n Nonnegative degree. Fractional values are rounded down.
 * @param x Real argument at which to evaluate the polynomial.
 * @throws {@link InvalidArgument} when `n < 0`.
 *
 * @reference https://en.wikipedia.org/wiki/Hermite_polynomials
 */
export function hermite(n: number, x: number): number {
  // VALIDATE PARAMETER
  if ((n = Math.floor(n)) < 0)
    throw new InvalidArgument(
      `Error on std.hermite(): n must be unsigned integer -> (n = ${n}).`,
    );

  // H_(k+1) = 2x H_k - 2k H_(k-1)
  let previous: number = 1;
  if (n === 0) return previous;
  let current: number = 2 * x;
  for (let k: number = 1; k < n; ++k)
    [previous, current] = [
      current,
      // AT x = 0 THE TERM IS ZERO EVEN WHEN H_k HAS OVERFLOWED
      2 * ((x === 0 ? 0 : x * current) - k * previous),
    ];
  return current;
}
