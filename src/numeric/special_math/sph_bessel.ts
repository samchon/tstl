//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { cyl_bessel_j } from "./cyl_bessel_j";

/**
 * Evaluate the spherical Bessel function of the first kind `j_n(x)`.
 *
 * Computes `sqrt(π / (2x)) J_(n+1/2)(x)` by {@link cyl_bessel_j}, so the
 * result is `NaN` or inaccurate where that function is for order `n + 1/2`.
 * It is also `0`, or loses significant digits, where `J_(n+1/2)(x)` underflows
 * but `j_n(x)` does not: `sph_bessel(1, 1e-250)` is `0`, where `j_1(1e-250)`
 * is `3.33e-251`. Below `x = π / (2 Number.MAX_VALUE)`, about `8.7e-309`, the
 * factor overflows and the result is `Infinity` or `NaN`. C++ leaves
 * `n >= 128` implementation-defined.
 *
 * C++ takes an unsigned `n`. TSTL neither rounds nor checks it, so a negative
 * or fractional `n` goes into the same formula: `sph_bessel(-1, 1)` is
 * `cos(1)`. A `NaN` `n` gives `0` for `x = Infinity`, where C++ has no `NaN`
 * degree.
 *
 * TSTL throws for `x <= 0` when `n` is an integer or `NaN`. C++ reports a
 * domain error only for `x < 0`; at `x = 0` it returns `1` for `n = 0` and `0`
 * otherwise.
 *
 * @param n Degree, a nonnegative integer.
 * @param x Argument, positive.
 * @throws {@link InvalidArgument} when `x < 0` and `n + 1/2` is neither an
 * integer nor infinite, or when `x = 0` and `n` is not `-1/2`.
 * @see https://en.wikipedia.org/wiki/Bessel_function#Spherical_Bessel_functions:_jn.2C_yn
 * @see https://dlmf.nist.gov/10.47.E3
 */
export function sph_bessel(n: number, x: number): number {
  return Math.sqrt(Math.PI / (2 * x)) * cyl_bessel_j(n + 0.5, x);
}
