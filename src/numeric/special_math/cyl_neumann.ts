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
import { cyl_bessel_j } from "./cyl_bessel_j";

/**
 * Evaluate the cylindrical Neumann function `Y_v(x)`.
 *
 * A negative integer `v` uses `Y_v = (-1)^v Y_(-v)`, and a negative fractional
 * one `Y_v = cos(vπ) Y_(-v) - sin(vπ) J_(-v)`. TSTL throws for `x <= 0`: C++
 * reports a domain error for `x < 0` and accepts `x = 0`, where `Y_v` is
 * infinite unless `v` is a negative half-integer.
 *
 * The result is `NaN` for an infinite `v` and for `x >= 1e15`, and when the
 * evaluation would take more than `1e6` recurrence steps: for
 * `|v| >= 1e6 + 1/2` when `x < 2`, and for `|v| - x >= 1e6 - 1/2` otherwise.
 * Where `x >= 2`, except where `x >= 1000` and `v² < x / 4`, the result comes
 * through a continued fraction, so its error grows with `x`, to about `1e-7` of
 * the amplitude `√(J_v² + Y_v²)` at `x = 1e5`. Such a result is wrong once
 * `x - |v|` exceeds about `1e6`, as in {@link cyl_bessel_j}. C++ leaves
 * `v >= 128` implementation-defined.
 *
 * Where `Y_v` overflows, an integer `0 < |v| < 637.6332191019412` gives a zero
 * instead of an infinity, of the sign of `Math.sin(v * Math.PI)`, as long as
 * `(x/2)^(|v| + 200)` is finite: `cyl_neumann(2, 1e-200)` is `-0`,
 * `cyl_neumann(1, 1e-320)` and `cyl_neumann(200, 3)` are `0`, but
 * `cyl_neumann(300, 10)` is `-Infinity`. At a non-integer
 * `|v| < 637.6332191019412` other than a negative half-integer, where the
 * evaluation gives `0` or `NaN` at `x < 1`, or the `Y` it takes comes out as
 * `0`, the result is `(J_v cos(vπ) - J_(-v)) / sin(vπ)` by
 * {@link cyl_bessel_j}. The evaluation fails so at a subnormal `x`, at a
 * half-integer `v` below about `x = max(|v|, 1) * 1.1e-308`, and at other
 * orders where `Y_|v|` overflows by far, up to about `x = 3e-206`. So
 * `cyl_neumann(0.5, 1e-310)` is `-7.98e154`, and `cyl_neumann(2.5, 1e-310)` is
 * `-Infinity`.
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

  if (x >= MathUtil.BESSEL_LIMIT || Math.abs(v) === Infinity) return NaN;
  else if (Number.isInteger(v)) {
    const value: number =
      v >= 0
        ? _Bessel_jy(v, x)[1]
        : (v % 2 === 0 ? 1 : -1) * _Bessel_jy(-v, x)[1];
    // WHERE Y OVERFLOWS, AND THE EVALUATION GIVES ±Infinity, NaN OR A ZERO,
    // (J_v cos(vπ) - J_(-v)) / sin(vπ) WITH π ROUNDED CANCELS TO +0 OVER THE
    // ROUNDED sin(vπ), WHILE THE 101 TERMS OF THE SERIES OF J_v, UP TO THE
    // POWER (x/2)^(|v| + 200), STAY FINITE
    if (
      (value === 0 || !Number.isFinite(value)) &&
      Math.abs(v) < MathUtil.BESSEL_ORDER_LIMIT &&
      Math.pow(x / 2, Math.abs(v) + 200) < Infinity
    )
      return 0 / Math.sin(v * Math.PI);
    return value;
  }

  // Y_(-u) = sin(uπ) J_u + cos(uπ) Y_u, WITH u = -v; AT A HALF-INTEGER ORDER
  // THE Y TERM VANISHES, EVEN WHERE Y HAS OVERFLOWED
  const cos: number = MathUtil.cos_pi(v);
  const [j, y]: [number, number] = _Bessel_jy(Math.abs(v), x);
  const value: number =
    v >= 0 ? y : (cos === 0 ? 0 : cos * y) - MathUtil.sin_pi(v) * j;
  if (
    (y === 0 || value === 0 || Number.isNaN(value)) &&
    x < BesselSeries.LIMIT &&
    Math.abs(v) < MathUtil.BESSEL_ORDER_LIMIT &&
    !(v < 0 && cos === 0)
  )
    // THE EVALUATION ABOVE FAILS WHERE J_(-v) DOMINATES: TAKE IT FROM
    // Y_v = (J_v cos(vπ) - J_(-v)) / sin(vπ)
    return (
      (cyl_bessel_j(v, x) * cos - cyl_bessel_j(-v, x)) / MathUtil.sin_pi(v)
    );
  return value;
}
