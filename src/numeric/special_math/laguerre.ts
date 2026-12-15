//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { assoc_laguerre } from "./assoc_laguerre";

/**
 * Evaluate the Laguerre polynomial of degree `n` at `x`.
 *
 * @param n Nonnegative degree. Fractional values are rounded down.
 * @param x Real argument at which to evaluate the polynomial.
 * @throws {@link InvalidArgument} when `n < 0`.
 *
 * @reference https://en.wikipedia.org/wiki/Laguerre_polynomials
 */
export function laguerre(n: number, x: number): number {
  return assoc_laguerre(n, 0, x);
}
