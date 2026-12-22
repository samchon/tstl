//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";
import { BesselSeries } from "../../internal/numeric/BesselSeries";
import { MathUtil } from "../../internal/numeric/MathUtil";
import { _Bessel_jy } from "../../internal/numeric/_Bessel_jy";

/**
 * Evaluate the cylindrical Neumann function `Y_v(x)`.
 *
 * A negative integer `v` uses `Y_v = (-1)^v Y_(-v)`, and a negative fractional
 * one `Y_v = cos(vπ) Y_(-v) - sin(vπ) J_(-v)`. At `x = 0` the
 * result is `0` for a negative half-integer `v` and infinite for any other.
 * TSTL throws where C++ reports a domain error, for `x < 0`.
 *
 * The evaluation ports Boost.Math's `bessel_jy`: the power series below
 * `x = 1` where its second part is negligible, the asymptotic amplitude and
 * phase for `x` large beside `v`, Hankel's expansion, and otherwise Temme's
 * series or Steed's continued fractions with a recurrence over the order.
 *
 * The result is `0` for `x = Infinity` with a finite `v`, `-Infinity` for
 * `v = Infinity` with a finite `x`, and `NaN` for `v = -Infinity` or for both
 * infinite. From `x = 1` it is `NaN`, where Boost reports an evaluation error,
 * for `|v|` beyond `2^31 - 1` and where a recurrence over the order would take
 * `1e6` steps or more: `cyl_neumann(1e6 + 0.5, 1.5)` is `NaN`. C++ leaves
 * `v >= 128` implementation-defined.
 *
 * @param v Order.
 * @param x Argument, nonnegative.
 * @throws {@link InvalidArgument} when `x < 0`.
 * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/detail/bessel_jy.hpp
 * @see https://en.wikipedia.org/wiki/Bessel_function#Bessel_functions_of_the_second_kind:_Y.CE.B1
 * @see https://dlmf.nist.gov/10.4.E1
 * @see https://dlmf.nist.gov/10.2.E3
 */
export function cyl_neumann(v: number, x: number): number {
  if (x < 0 && Math.abs(v) <= Infinity)
    throw new InvalidArgument(
      `Error on std.cyl_neumann(): x must not be negative -> (x = ${x}).`,
    );

  // A NaN ARGUMENT FALLS OUTSIDE BOTH DOMAINS
  if (!(x >= 0 && Math.abs(v) <= Infinity)) return NaN;
  else if (x === 0) return _Limit(v);

  // Y_v(x) VANISHES AS x GROWS AND TENDS TO -Infinity AS v DOES: TOGETHER, OR
  // ALONG v = -Infinity, THEY HAVE NO LIMIT
  if (x === Infinity) return Math.abs(v) < Infinity ? 0 : NaN;
  else if (v === Infinity) return -Infinity;
  else if (Number.isInteger(v)) {
    // Y_(-v) = (-1)^v Y_v
    const order: number = Math.abs(v);
    let y: number = _Bessel_jy(order, x, false, true)[1];
    // THE EVALUATION REFUSES AN ORDER BEYOND THE LARGEST int, OR A RECURRENCE
    // OF A MILLION STEPS OR MORE. BELOW x = 1, WHERE Y_n OVERFLOWS, THE
    // LEADING TERM -(Γ(n) / π) (2/x)^n OF THE SERIES STILL GIVES THE LIMIT
    if (x < BesselSeries.LIMIT && Number.isNaN(y))
      y = BesselSeries.power(-1 / Math.PI, -order, x, order, 1);
    return (v < 0 && v % 2 !== 0 ? -1 : 1) * y;
  }

  // Y_(-u) = sin(uπ) J_u + cos(uπ) Y_u, WITH u = -v, BY THE REFLECTION OF
  // THE EVALUATION
  const value: number = _Bessel_jy(v, x, false, true)[1];
  if (x < BesselSeries.LIMIT && Number.isNaN(value)) {
    // THE EVALUATION REFUSES AN ORDER BEYOND THE LARGEST int, OR A RECURRENCE
    // OF A MILLION STEPS OR MORE: BELOW x = 1, WHERE Y_v OVERFLOWS, TAKE
    // Y_v = (J_v cos(vπ) - J_(-v)) / sin(vπ) FROM THE SERIES
    const cos: number = MathUtil.cos_pi(v);
    const sin: number = MathUtil.sin_pi(v);
    return (
      (cos === 0 ? 0 : BesselSeries.evaluate(v, x, -1, cos / sin)) +
      BesselSeries.evaluate(-v, x, -1, -1 / sin)
    );
  }
  return value;
}

/**
 * Take the limit of `Y_v(x)` as `x` falls to `0`.
 *
 * @param v Order.
 * @returns `±Infinity`, `0` for a negative half-integer, or `NaN` for
 * `-Infinity`.
 * @see https://dlmf.nist.gov/10.7.E4
 */
function _Limit(v: number): number {
  if (v >= 0) return -Infinity;
  // Y_v = cos(vπ) Y_(-v) - sin(vπ) J_(-v), WHERE J_(-v) VANISHES
  const cos: number = MathUtil.cos_pi(v);
  return cos === 0 ? 0 : -cos * Infinity;
}
