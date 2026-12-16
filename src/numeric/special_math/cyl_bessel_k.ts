//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";
import { BesselSeries } from "../../internal/numeric/BesselSeries";
import { MathUtil } from "../../internal/numeric/MathUtil";
import { _Bessel_ik } from "../../internal/numeric/_Bessel_ik";
import { cyl_bessel_i } from "./cyl_bessel_i";

/**
 * Evaluate the modified cylindrical Bessel function of the second kind `K_n`.
 *
 * A negative `n` uses `K_n = K_(-n)`. TSTL throws for `x <= 0`: C++ reports a
 * domain error for `x < 0` and accepts `x = 0`, where `K_n` is infinite.
 *
 * The result is `NaN` for an infinite `n` or `x` and for any other
 * `|n| >= 1e6 + 1/2`; C++ leaves `n >= 128` implementation-defined.
 *
 * The evaluation gives `0` or `NaN` at some `x < 1`: at a subnormal `x`, at a
 * half-integer `n` below about `x = max(|n|, 1) * 1.1e-308`, and at other
 * large orders up to about `x = 1e-305`. At a non-integer
 * `|n| < 637.6332191019412` the result there is
 * `(π/2) (I_(-n) - I_n) / sin(nπ)` by {@link cyl_bessel_i}, which is `NaN`
 * where `I_(-n)` is `NaN`. So `cyl_bessel_k(0.9, 1e-310)` is `9.97e278`,
 * `cyl_bessel_k(2.5, 1e-310)` is `Infinity` and `cyl_bessel_k(3.3, 5e-324)` is
 * `NaN`. At `|n| = 1/2` it takes `I_(1/2)` as `sqrt(2 / (πx)) sinh(x)`, whose
 * factor overflows below about `x = 3.5e-309`, so `cyl_bessel_k(0.5, 8e-309)`
 * is `1.40e154`, but `cyl_bessel_k(0.5, 1e-310)` is `-Infinity` where
 * `K_(1/2)(1e-310)` is `1.25e155`, and `x = 5e-324` gives `NaN`. At an
 * integer `2 <= |n| < 637.6332191019412` the result there is `Infinity` where
 * `(x/2)^-|n|` overflows but `(x/2)^(2 - |n|)` does not, as for
 * `cyl_bessel_k(2, 2.2250738585072014e-308)`. Elsewhere the `0` or `NaN`
 * stands: `cyl_bessel_k(5, 5e-308)` is `0`, where `K_5(5e-308)` overflows.
 *
 * C++ returns `NaN` for every `NaN` argument. TSTL still throws for a `NaN`
 * `n` with `x <= 0`.
 *
 * @param n Order.
 * @param x Argument, positive.
 * @throws {@link InvalidArgument} when `x <= 0`.
 * @see https://en.wikipedia.org/wiki/Bessel_function#Modified_Bessel_functions:_I.CE.B1_.2C_K.CE.B1
 * @see https://dlmf.nist.gov/10.27.E3
 */
export function cyl_bessel_k(n: number, x: number): number {
  if (x <= 0)
    throw new InvalidArgument(
      `Error on std.cyl_bessel_k(): requires x > 0 -> (x = ${x}).`,
    );

  // K_(-v) = K_v
  const v: number = Math.abs(n);
  if (x === Infinity || v === Infinity) return NaN;

  const value: number = _Bessel_ik(v, x)[1];
  if (
    !(value === 0 || Number.isNaN(value)) ||
    !(x < BesselSeries.LIMIT) ||
    !(v < MathUtil.BESSEL_ORDER_LIMIT)
  )
    return value;
  else if (v === 0.5)
    // THE FORMER (π/2) (I_(-1/2) - I_(1/2)), WITH I_(1/2) = sqrt(2 / (πx)) sinh(x)
    // OVERFLOWING BELOW ABOUT x = 3.5e-309
    return (Math.PI / 2) * (cyl_bessel_i(-v, x) - BesselSeries.half(x));
  else if (Number.isInteger(v))
    // K_v(x) ~ (Γ(v) / 2) (x/2)^-v OVERFLOWS. OF THE POWERS (x/2)^(2k - v)
    // FOR k = 0 .. v - 2 IN THE POWER SERIES OF I_(-v), WHERE THE FIRST ONE
    // OVERFLOWS ALONE THE RESULT IS Infinity
    return v >= 2 &&
      Math.pow(x / 2, -v) === Infinity &&
      Math.pow(x / 2, 2 - v) < Infinity
      ? Infinity
      : value;
  // THE EVALUATION ABOVE FAILS WHERE I_(-v) DOMINATES: TAKE IT FROM
  // K_v = (π/2) (I_(-v) - I_v) / sin(vπ)
  return (
    ((Math.PI / 2) * (cyl_bessel_i(-v, x) - cyl_bessel_i(v, x))) /
    MathUtil.sin_pi(v)
  );
}
