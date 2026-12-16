//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { cyl_neumann } from "./cyl_neumann";

/**
 * Evaluate the spherical Neumann function `y_n(x)`.
 *
 * Computes `sqrt(π / (2x)) Y_(n+1/2)(x)` by {@link cyl_neumann}, so the
 * result is `NaN` or inaccurate where that function is for order `n + 1/2`.
 * C++ leaves `n >= 128` implementation-defined.
 *
 * C++ takes an unsigned `n`. TSTL neither rounds nor checks it, so a negative
 * or fractional `n` goes into the same formula: `sph_neumann(-1, 1)` is
 * `sin(1)`. A `NaN` `n` gives `0` for `x = Infinity`, where C++ has no `NaN`
 * degree.
 *
 * TSTL throws for `x <= 0`: C++ reports a domain error for `x < 0` and
 * accepts `x = 0`, where `y_n` is infinite.
 *
 * @param n Degree, a nonnegative integer.
 * @param x Argument, positive.
 * @throws {@link InvalidArgument} when `x <= 0`.
 * @see https://en.wikipedia.org/wiki/Bessel_function#Spherical_Bessel_functions:_jn.2C_yn
 * @see https://dlmf.nist.gov/10.47.E4
 */
export function sph_neumann(n: number, x: number): number {
  let ret: number = Math.sqrt(Math.PI / (2 * x));
  ret *= cyl_neumann(n + 0.5, x);

  return ret;
}
