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
 * result is `NaN` where that function gives `NaN` for order `n + 1/2`. C++
 * leaves `n >= 128` implementation-defined.
 *
 * TSTL throws for `x <= 0`. C++ reports a domain error only for `x < 0`; at
 * `x = 0` it returns `1` for `n = 0` and `0` otherwise.
 *
 * @param n Degree, a nonnegative integer.
 * @param x Argument, positive.
 * @throws {@link InvalidArgument} when `x <= 0`.
 * @see https://en.wikipedia.org/wiki/Bessel_function#Spherical_Bessel_functions:_jn.2C_yn
 * @see https://dlmf.nist.gov/10.47.E3
 */
export function sph_bessel(n: number, x: number): number {
  return Math.sqrt(Math.PI / (2 * x)) * cyl_bessel_j(n + 0.5, x);
}
