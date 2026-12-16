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
 * At a non-integer `|v| < 637.6332191019412` other than a negative
 * half-integer, where the evaluation gives `0` or `NaN` at `x < 1`, or the `Y`
 * it takes comes out as `0`, the result is `(J_v cos(vπ) - J_(-v)) / sin(vπ)`
 * by {@link cyl_bessel_j}. The evaluation fails so at a subnormal `x`, at a
 * half-integer `v` below about `x = max(|v|, 1) * 1.1e-308`, and at other
 * orders where `Y_|v|` overflows by far, up to about `x = 3e-206`. So
 * `cyl_neumann(0.5, 1e-310)` is `-7.98e154`, and `cyl_neumann(2.5, 1e-310)` is
 * `-Infinity`.
 *
 * At a nonzero integer `|v| < 637.6332191019412`, where the evaluation gives
 * `0` or `NaN` at `x < 1`, the result is the zero `0 / sin(vπ)` with the
 * rounded `sin(vπ)`, though `|Y_v|` is huge or infinite there:
 * `cyl_neumann(1, 5e-324)` is `0`, `cyl_neumann(2, 5e-324)` is `-0`, and
 * `cyl_neumann(1, 8e-309)` is `0`, where `Y_1(8e-309)` is `-7.96e307`. And `cyl_neumann(-0.5, 5e-324)` is `-Infinity`, where `x / 2`
 * rounds to `0`, though `Y_(-1/2)(5e-324)` is `1.78e-162`.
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
    // Y_(-v) = (-1)^v Y_v
    const value: number =
      (v < 0 && v % 2 !== 0 ? -1 : 1) * _Bessel_jy(Math.abs(v), x)[1];
    // WHERE THE EVALUATION FAILS, THE FORMER (J_v cos(vπ) - J_(-v)) / sin(vπ)
    // CANCELLED TO A ZERO OVER THE ROUNDED sin(vπ); Y_0 HAS A ROOT BELOW 1
    const failed: boolean =
      v !== 0 &&
      (value === 0 || Number.isNaN(value)) &&
      x < BesselSeries.LIMIT &&
      Math.abs(v) < MathUtil.BESSEL_ORDER_LIMIT;
    return failed ? 0 / Math.sin(v * Math.PI) : value;
  }

  // Y_(-u) = sin(uπ) J_u + cos(uπ) Y_u, WITH u = -v; AT A HALF-INTEGER ORDER
  // THE Y TERM VANISHES, EVEN WHERE Y HAS OVERFLOWED
  const cos: number = MathUtil.cos_pi(v);
  const [j, y]: [number, number] = _Bessel_jy(Math.abs(v), x);
  const value: number =
    v >= 0 ? y : (cos === 0 ? 0 : cos * y) - MathUtil.sin_pi(v) * j;
  if (v === -0.5 && x / 2 === 0)
    // WHERE x / 2 ROUNDS TO 0, J_(1/2) COMES OUT AS 0: KEEP THE FORMER
    // (J_v cos(vπ) - J_(-v)) / sin(vπ), WHOSE ROUNDED cos(vπ) LEAVES -Infinity
    return (
      (cyl_bessel_j(v, x) * Math.cos(v * Math.PI) - j) / Math.sin(v * Math.PI)
    );
  else if (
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
