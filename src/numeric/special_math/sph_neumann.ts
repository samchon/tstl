//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { MathUtil } from "../../internal/numeric/MathUtil";
import { cyl_bessel_j } from "./cyl_bessel_j";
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
 * `sin(1)`. An infinite `n` or `x` gives `NaN`, as `x >= 1e15` does.
 *
 * Where `sqrt(π / (2x))` overflows, below about `x = 8.7e-309`, a negative
 * integer `n >= -638` takes `Y_v` with `v = n + 1/2` as
 * `(J_v cos(vπ) - J_(-v)) / sin(vπ)` with the rounded `cos(vπ)` and
 * `sin(vπ)`, so the result is infinite: `sph_neumann(-1, 5e-324)` is
 * `-Infinity`, where `y_(-1)(5e-324)` is `1`.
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
  const order: number = n + 0.5;
  const scale: number = Math.sqrt(Math.PI / (2 * x));
  if (
    scale === Infinity &&
    order < 0 &&
    order > -MathUtil.BESSEL_ORDER_LIMIT &&
    MathUtil.cos_pi(order) === 0
  )
    // AT A NEGATIVE INTEGER n, WHERE THE SCALE OVERFLOWS, KEEP THE FORMER
    // (J_v cos(vπ) - J_(-v)) / sin(vπ), WHOSE ROUNDED cos(vπ) LEAVES A HUGE Y
    return (
      (scale *
        (cyl_bessel_j(order, x) * Math.cos(order * Math.PI) -
          cyl_bessel_j(-order, x))) /
      Math.sin(order * Math.PI)
    );
  return scale * cyl_neumann(order, x);
}
