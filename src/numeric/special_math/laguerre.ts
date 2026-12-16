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
 * down. An infinite `x` gives the limit, `1` for `n = 0` and `±Infinity` for
 * any other finite `n`, and `NaN` for an infinite `n`. For a finite `x` the
 * result is `NaN` when the rounded `n` exceeds `1e6`; C++ leaves `n >= 128`
 * implementation-defined.
 *
 * Every `x` is accepted, where C++ reports a domain error for `x < 0`.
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
