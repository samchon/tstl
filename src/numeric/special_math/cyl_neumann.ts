//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";
import { MathUtil } from "../../internal/numeric/MathUtil";
import { _Bessel_jy } from "../../internal/numeric/_Bessel_jy";

/**
 * Evaluate the cylindrical Neumann function `Y_v(x)`.
 *
 * A negative integer `v` uses `Y_v = (-1)^v Y_(-v)`, and a negative fractional
 * one `Y_v = cos(vπ) Y_(-v) - sin(vπ) J_(-v)`. TSTL throws for `x <= 0`: C++
 * reports a domain error for `x < 0` and accepts `x = 0`, where `Y_v` is
 * infinite.
 *
 * For a finite `x`, the result is `-Infinity` for `v = Infinity`, and `NaN`
 * when the evaluation would take more than `1e6` recurrence steps: for
 * `|v| >= 1e6 + 1/2` when `x < 2`, and for `|v| - x >= 1e6 - 1/2` otherwise.
 * Where `v² >= x / 4`, a continued fraction that stops after `1e6` terms makes
 * the result inaccurate once `x - |v|` exceeds about `1e6`, as in
 * {@link cyl_bessel_j}. C++ leaves `v >= 128` implementation-defined.
 *
 * Near zero the recurrence coefficients overflow. For `|v| >= 1/2` and `x`
 * below about `max(|v|, 1)` times `1.1e-308`, the result can be `0`, `-0` or
 * `NaN` where `Y_v(x)` is finite: `cyl_neumann(1, 1e-308)` is `-0`, where
 * `Y_1(1e-308)` is `-6.37e307`. At `x = Number.MIN_VALUE` the result is `NaN`
 * for every order but a negative half-integer one, which gives `0`.
 *
 * C++ returns `NaN` for every `NaN` argument. TSTL still throws for a `NaN`
 * `v` with `x <= 0`, returns `0` for it with `x = Infinity`, and returns
 * `-Infinity` for a `NaN` `x` with `v = Infinity`.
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

  if (x === Infinity) return 0;
  else if (v === Infinity) return -Infinity;
  else if (v >= 0) return _Bessel_jy(v, x)[1];
  else if (Number.isInteger(v))
    return (v % 2 === 0 ? 1 : -1) * _Bessel_jy(-v, x)[1];

  // Y_(-u) = sin(uπ) J_u + cos(uπ) Y_u, WITH u = -v
  const [j, y]: [number, number] = _Bessel_jy(-v, x);
  const cos: number = MathUtil.cos_pi(v);
  // AT A HALF-INTEGER ORDER THE Y TERM VANISHES, EVEN WHERE Y HAS OVERFLOWED
  return (cos === 0 ? 0 : cos * y) - MathUtil.sin_pi(v) * j;
}
