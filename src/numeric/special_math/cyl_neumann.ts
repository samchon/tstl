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
 * one `Y_v = cos(vπ) Y_(-v) - sin(vπ) J_(-v)`. TSTL throws for `x <= 0`: C++
 * reports a domain error for `x < 0` and accepts `x = 0`, where `Y_v` is
 * infinite unless `v` is a negative half-integer.
 *
 * The result is `0` for `x = Infinity` with a finite `v`, `-Infinity` for
 * `v = Infinity` with a finite `x`, and `NaN` for `v = -Infinity` or for both
 * infinite. From `x = 1` it is `NaN` where the evaluation would take more than
 * `1e6` recurrence steps: for `|v| >= 1e6 + 1/2` when `x < 2`, and for
 * `|v| - x >= 1e6 - 1/2` otherwise. Where `x >= 2`, except where `x >= 1000`
 * and `v² < x / 4`, the result comes through a continued fraction, so its
 * error grows with `x`, to about `1e-7` of the amplitude `√(J_v² + Y_v²)` at
 * `x = 1e5`. Such a result is wrong once `x - |v|` exceeds about `1e6`, as in
 * {@link cyl_bessel_j}. C++ leaves `v >= 128` implementation-defined.
 *
 * C++ returns `NaN` for every `NaN` argument. TSTL still throws for a `NaN`
 * `v` with `x <= 0`.
 *
 * @param v Order.
 * @param x Argument, positive.
 * @throws {@link InvalidArgument} when `x <= 0`.
 * @see https://en.wikipedia.org/wiki/Bessel_function#Bessel_functions_of_the_second_kind:_Y.CE.B1
 * @see https://dlmf.nist.gov/10.4.E1
 * @see https://dlmf.nist.gov/10.2.E3
 */
export function cyl_neumann(v: number, x: number): number {
  if (x <= 0)
    throw new InvalidArgument(
      `Error on std.cyl_neumann(): x must be greater than zero -> (x = ${x}).`,
    );

  // Y_v(x) VANISHES AS x GROWS AND TENDS TO -Infinity AS v DOES: TOGETHER, OR
  // ALONG v = -Infinity, THEY HAVE NO LIMIT
  if (x === Infinity) return Math.abs(v) < Infinity ? 0 : NaN;
  else if (v === Infinity) return x > 0 ? -Infinity : NaN;
  else if (Number.isInteger(v)) {
    // Y_(-v) = (-1)^v Y_v
    const order: number = Math.abs(v);
    let y: number = _Bessel_jy(order, x)[1];
    // THE EVALUATION ABOVE FAILS AS x FALLS, WHERE Y_n OVERFLOWS OR ITS
    // LEADING TERM -(Γ(n) / π) (2/x)^n DOMINATES, THE REST SMALLER BY A
    // FACTOR OF x² OR x^(2n) ln(x). IT NEVER FAILS FOR Y_0, WHICH HAS A ROOT
    // BELOW 1, AT 0.89
    if (x < BesselSeries.LIMIT && (Number.isNaN(y) || (y === 0 && order > 0)))
      y = BesselSeries.power(-1 / Math.PI, -order, x, order, 1);
    return (v < 0 && v % 2 !== 0 ? -1 : 1) * y;
  }

  // Y_(-u) = sin(uπ) J_u + cos(uπ) Y_u, WITH u = -v
  const [j, y]: [number, number] = _Bessel_jy(Math.abs(v), x);
  const cos: number = MathUtil.cos_pi(v);
  // AT A HALF-INTEGER ORDER THE Y TERM VANISHES, EVEN WHERE Y HAS OVERFLOWED
  const value: number =
    v > 0 ? y : (cos === 0 ? 0 : cos * y) - MathUtil.sin_pi(v) * j;
  if (
    x < BesselSeries.LIMIT &&
    (y === 0 || Number.isNaN(y) || Number.isNaN(value))
  ) {
    // THE EVALUATION ABOVE FAILS AS x FALLS: TAKE
    // Y_v = (J_v cos(vπ) - J_(-v)) / sin(vπ) FROM THE SERIES
    const sin: number = MathUtil.sin_pi(v);
    return (
      (cos === 0 ? 0 : BesselSeries.evaluate(v, x, -1, cos / sin)) +
      BesselSeries.evaluate(-v, x, -1, -1 / sin)
    );
  }
  return value;
}
