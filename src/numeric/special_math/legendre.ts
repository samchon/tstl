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
 * Where C++ reports a domain error, for `|x| > 1`, TSTL throws.
 *
 * @param n Degree, nonnegative.
 * @param x Argument in `[-1, 1]`.
 * @throws {@link InvalidArgument} when `n < 0` or `|x| > 1`.
 * @see http://en.cppreference.com/w/cpp/numeric/special_math/legendre
 * @see https://dlmf.nist.gov/18.9#i
 */
export function legendre(n: number, x: number): number {
  return assoc_legendre(n, 0, x);
}
