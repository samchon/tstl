//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { BesselSeries } from "../../internal/numeric/BesselSeries";
import { MathUtil } from "../../internal/numeric/MathUtil";
import { _Subnormal_loss } from "../../internal/numeric/_Subnormal_loss";
import { cyl_bessel_j } from "./cyl_bessel_j";

/**
 * Evaluate the spherical Bessel function of the first kind `j_n(x)`.
 *
 * Computes `sqrt(π / (2x)) J_(n+1/2)(x)` by {@link cyl_bessel_j}, so the
 * result is `NaN` or inaccurate where that function is for order `n + 1/2`.
 * Below `x = 1`, where the product leaves the range of a double or a
 * subnormal factor costs it precision, the power series carries the factor
 * instead. C++ leaves `n >= 128` implementation-defined.
 *
 * C++ takes an unsigned `n`. TSTL neither rounds nor checks it, so a negative
 * or fractional `n` goes into the same formula: `sph_bessel(-1, 1)` is
 * `cos(1)`.
 *
 * At `x = 0` the result is `1` for `n = 0` and `0` for `n > 0`. TSTL throws
 * where C++ reports a domain error, for an integer `n` with `x < 0`.
 *
 * @param n Degree, a nonnegative integer.
 * @param x Argument, nonnegative.
 * @throws {@link InvalidArgument} when `x < 0` and `n + 1/2` is a fraction.
 * @see https://en.wikipedia.org/wiki/Bessel_function#Spherical_Bessel_functions:_jn.2C_yn
 * @see https://dlmf.nist.gov/10.47.E3
 */
export function sph_bessel(n: number, x: number): number {
  const order: number = n + 0.5;
  // j_n(x) ~ (√π / 2) (x/2)^n / Γ(n + 3/2), WHICH IS 1 FOR n = 0
  if (x === 0) return BesselSeries.limit(n, order);

  // sqrt(π / (2x)), OR sqrt(π / 2) / sqrt(x) WHERE π / (2x) OVERFLOWS
  const root: number = Math.sqrt(Math.PI / (2 * x));
  const scale: number =
    root < Infinity ? root : Math.sqrt(Math.PI / 2) / Math.sqrt(x);
  if (!(x > 0 && x < BesselSeries.LIMIT)) return scale * cyl_bessel_j(order, x);

  // THE PRODUCT ITSELF WHERE A SUBNORMAL FACTOR COSTS IT NO MORE THAN THE
  // FEW UNITS IN THE LAST PLACE THAT THE SERIES DOES
  const j: number = cyl_bessel_j(order, x);
  const value: number = scale * j;
  if (_Subnormal_loss(value, [scale, j]) <= 4 * MathUtil.ULP) return value;

  // THE SERIES CARRIES THE SCALE, SO THE RESULT STAYS IN RANGE WHERE
  // J_(n+1/2) ALONE UNDERFLOWS; J_(-m) = (-1)^m J_m
  return Number.isInteger(order) && order < 0
    ? BesselSeries.evaluate(-order, x, -1, order % 2 === 0 ? scale : -scale)
    : BesselSeries.evaluate(order, x, -1, scale);
}
