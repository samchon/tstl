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

/**
 * Evaluate the modified cylindrical Bessel function of the first kind `I_n(x)`.
 *
 * A negative integer `n` uses `I_n = I_(-n)`, and a negative fractional one
 * `I_n = I_(-n) - (2/π) sin(nπ) K_(-n)`. A negative `x` uses
 * `I_n(-x) = (-1)^n I_n(x)`, which requires an integer `n`, except that a
 * zero stays `0` for `0 <= n < 637.6332191019412` where `(|x|/2)^(n + 200)` is
 * finite; C++ reports a domain error for every `x < 0`. At `x = 0` the result
 * is `1` for `n = 0`, and TSTL throws for any other `n`, where C++ returns `0`
 * for `n > 0` and `NaN` for a `NaN` order.
 *
 * The result is `NaN` for an infinite `n` or `x` and for any other
 * `|n| >= 1e6 + 1/2`, and `Infinity` for `n = 1/2` and `x >= 1e15`, though
 * other orders give `NaN` at `x = 1e300`. `n = 1/2` gives `Infinity` at
 * `x = 5e-324` too, where `x / 2` rounds to `0`, and `I_(1/2)(5e-324)` is
 * `1.78e-162`. C++ leaves `n >= 128` implementation-defined.
 *
 * At a negative non-integer `n > -738.6332191019412`, where the evaluation
 * gives `0` or `NaN` at `x < 1`, or `K_(-n)` comes out as `0`, the result is
 * the sum of the first two terms of the power series. The evaluation fails so
 * at a subnormal `x`, at a half-integer `n` below about
 * `x = max(|n|, 1) * 1.1e-308`, and at other large orders up to about
 * `x = 1e-305`. The sum is `±Infinity` where the first overflows, or
 * where `x / 2` rounds to `0`, and `NaN` where the second overflows too, with
 * the opposite sign. So `cyl_bessel_i(-0.9, 1e-310)` is `1.96e278`,
 * `cyl_bessel_i(-1.5, 1e-310)` is `-Infinity` and `cyl_bessel_i(-3.3, 5e-324)`
 * is `NaN`, but `cyl_bessel_i(-12.4, 1e-300)` is `Infinity`.
 *
 * C++ returns `NaN` for every `NaN` argument. TSTL throws for a `NaN` `n` with
 * `x < 0`.
 *
 * @param n Order.
 * @param x Argument.
 * @throws {@link InvalidArgument} when `x < 0` and `n` is neither an integer
 * nor infinite, or when `x = 0` and `n` is not `0`.
 * @see https://en.wikipedia.org/wiki/Bessel_function#Modified_Bessel_functions:_I.CE.B1_.2C_K.CE.B1
 * @see https://dlmf.nist.gov/10.27.E2
 * @see https://dlmf.nist.gov/10.25.E2
 */
export function cyl_bessel_i(n: number, x: number): number {
  // VALIDATION
  if (x < 0 && Math.floor(n) !== n)
    throw new InvalidArgument(
      `Error on std.cyl_bessel_i(): n must be integer when x is negative -> (n = ${n}, x = ${x}).`,
    );
  else if (x === 0 && n !== 0)
    throw new InvalidArgument(
      `Error on std.cyl_bessel_i(): n must be zero when x is zero -> (n = ${n}, x = ${x}).`,
    );

  // COMPUTATION
  if (x === 0) return 1;
  else if (Math.abs(n) === Infinity || Math.abs(x) === Infinity) return NaN;
  else if (x < 0) {
    // A ZERO STAYS POSITIVE AT A NONNEGATIVE ORDER, WHERE THE POWER SERIES
    // OVER 101 TERMS MEETS NO GAMMA VALUE OF NaN
    const value: number = cyl_bessel_i(n, -x);
    return value === 0 && n >= 0 && BesselSeries.finite(n, -x)
      ? value
      : (n % 2 === 0 ? 1 : -1) * value;
  } else if (n === 0.5 && x >= MathUtil.BESSEL_LIMIT) return Infinity;
  else if (n >= 0 || Number.isInteger(n)) {
    const value: number = _Bessel_ik(Math.abs(n), x)[0];
    return value === 0 && n === 0.5
      ? // WHERE x / 2 ROUNDS TO 0, KEEP THE FORMER sqrt(2 / (πx)) sinh(x)
        BesselSeries.half(x)
      : value;
  }

  // I_(-v) = I_v + (2/π) sin(vπ) K_v
  const [i, k]: [number, number] = _Bessel_ik(-n, x);
  const value: number = i - (2 / Math.PI) * MathUtil.sin_pi(n) * k;
  if (
    (k === 0 || value === 0 || Number.isNaN(value)) &&
    x < BesselSeries.LIMIT &&
    -n < MathUtil.LANCZOS_NAN
  ) {
    // THE EVALUATION ABOVE FAILS WHERE THE FIRST TERM DOMINATES
    return BesselSeries.leading(n, x, 1);
  }
  return value;
}
