//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { assoc_laguerre } from "./assoc_laguerre";

/**
 * Evaluate the Laguerre polynomial `L_n(x)`.
 *
 * Equals {@link assoc_laguerre} with order `0`. Fractional `n` is rounded
 * down. The result is `NaN` when the rounded `n` exceeds `1e6`; C++ leaves
 * `n >= 128` implementation-defined.
 *
 * Every `x` is accepted, where C++ reports a domain error for `x < 0`. A `NaN`
 * `x` gives `1` for a rounded `n` of `0`, where C++ returns `NaN`.
 *
 * @param n Degree, nonnegative.
 * @param x Argument.
 * @throws {@link InvalidArgument} when `n < 0`.
 * @see https://en.wikipedia.org/wiki/Laguerre_polynomials
 * @see https://dlmf.nist.gov/18.9#i
 */
export function laguerre(n: number, x: number): number {
  return assoc_laguerre(n, 0, x);
}
