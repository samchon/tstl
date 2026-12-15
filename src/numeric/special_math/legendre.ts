//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { assoc_legendre } from "./assoc_legendre";

/**
 * Evaluate the Legendre polynomial `P_n(x)`.
 *
 * Equals {@link assoc_legendre} with order `0`. Fractional `n` is rounded
 * down. The result is `NaN` when the rounded `n` exceeds `1e6`; C++ leaves
 * `n >= 128` implementation-defined.
 *
 * Where C++ reports a domain error, for `|x| > 1`, TSTL throws. A `NaN` `x`
 * gives `1` for a rounded `n` of `0`, where C++ returns `NaN`, and a `NaN` `n`
 * still throws for `|x| > 1`.
 *
 * @param n Degree, nonnegative.
 * @param x Argument in `[-1, 1]`.
 * @throws {@link InvalidArgument} when `n < 0` or `|x| > 1`.
 * @see https://dlmf.nist.gov/18.9#i
 */
export function legendre(n: number, x: number): number {
  return assoc_legendre(n, 0, x);
}
