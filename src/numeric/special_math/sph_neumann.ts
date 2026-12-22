//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { BesselSeries } from "../../internal/numeric/BesselSeries";
import { MathUtil } from "../../internal/numeric/MathUtil";
import { _Subnormal_loss } from "../../internal/numeric/_Subnormal_loss";
import { cyl_neumann } from "./cyl_neumann";

/**
 * Evaluate the spherical Neumann function `y_n(x)`.
 *
 * Computes `sqrt(π / (2x)) Y_(n+1/2)(x)` by {@link cyl_neumann}, so the
 * result is `NaN` or inaccurate where that function is for order `n + 1/2`.
 * Below `x = 1`, where the product leaves the range of a double or a
 * subnormal factor costs it precision, an integer `n` takes
 * `Y_(n+1/2) = (-1)^(n+1) J_(-n-1/2)` from the power series instead. C++
 * leaves `n >= 128` implementation-defined.
 *
 * C++ takes an unsigned `n`. TSTL neither rounds nor checks it, so a negative
 * or fractional `n` goes into the same formula: `sph_neumann(-1, 1)` is
 * `sin(1)`.
 *
 * At `x = 0` the result is `-Infinity` for a degree of C++. TSTL throws where
 * C++ reports a domain error, for `x < 0`.
 *
 * @param n Degree, a nonnegative integer.
 * @param x Argument, nonnegative.
 * @throws {@link InvalidArgument} when `x < 0`.
 * @see https://en.wikipedia.org/wiki/Bessel_function#Spherical_Bessel_functions:_jn.2C_yn
 * @see https://dlmf.nist.gov/10.47.E4
 */
export function sph_neumann(n: number, x: number): number {
  const order: number = n + 0.5;
  if (x === 0)
    // y_n = (-1)^(n+1) j_(-n-1) FOR A NEGATIVE INTEGER n
    return n < 0 && Number.isInteger(n)
      ? BesselSeries.limit(-n - 1, -order)
      : cyl_neumann(order, x);

  // sqrt(π / (2x)), OR sqrt(π / 2) / sqrt(x) WHERE π / (2x) OVERFLOWS
  const root: number = Math.sqrt(Math.PI / (2 * x));
  const scale: number =
    root < Infinity ? root : Math.sqrt(Math.PI / 2) / Math.sqrt(x);
  if (!(x > 0 && x < BesselSeries.LIMIT && MathUtil.cos_pi(order) === 0))
    return scale * cyl_neumann(order, x);

  // THE PRODUCT ITSELF WHERE A SUBNORMAL FACTOR COSTS IT NO MORE THAN THE
  // FEW UNITS IN THE LAST PLACE THAT THE SERIES DOES
  const y: number = cyl_neumann(order, x);
  const value: number = scale * y;
  if (_Subnormal_loss(value, [scale, y]) <= 4 * MathUtil.ULP) return value;

  // AT A HALF-INTEGER ORDER, Y_v = -J_(-v) / sin(vπ); THE SERIES CARRIES THE
  // SCALE, SO THE RESULT STAYS IN RANGE WHERE J_(-v) ALONE UNDERFLOWS
  return BesselSeries.evaluate(-order, x, -1, -scale / MathUtil.sin_pi(order));
}
