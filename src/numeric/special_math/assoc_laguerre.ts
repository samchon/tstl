//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";

/**
 * Evaluate the associated Laguerre polynomial of degree `n` and order `m` at
 * `x`.
 *
 * @param n Nonnegative degree. Fractional values are rounded down.
 * @param m Nonnegative order. Fractional values are rounded down.
 * @param x Real argument at which to evaluate the polynomial.
 * @throws {@link InvalidArgument} when `n < 0` or `m < 0`.
 *
 * @reference https://en.wikipedia.org/wiki/Laguerre_polynomials#Generalized_Laguerre_polynomials
 */
export function assoc_laguerre(n: number, m: number, x: number): number {
  // VALIDATE PARAMETERS
  if ((n = Math.floor(n)) < 0 || (m = Math.floor(m)) < 0)
    throw new InvalidArgument(
      `Error on std.assoc_laguerre(): both n and m must be unsigned integer -> (n = ${n}, m = ${m}).`,
    );

  // k L_k = (2k - 1 + m - x) L_(k-1) - (k - 1 + m) L_(k-2)
  let previous: number = 1;
  if (n === 0) return previous;
  let current: number = -x + m + 1;
  for (let k: number = 2; k <= n; ++k)
    [previous, current] = [
      current,
      ((2 * k - 1 + m - x) * current - (k - 1 + m) * previous) / k,
    ];
  return current;
}
