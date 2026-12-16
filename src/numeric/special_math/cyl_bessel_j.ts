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
 * Evaluate the cylindrical Bessel function of the first kind `J_n(x)`.
 *
 * A negative integer `n` uses `J_n = (-1)^n J_(-n)`, and a negative fractional
 * one `J_n = cos(nπ) J_(-n) + sin(nπ) Y_(-n)`. Below `|x| = 1` the power
 * series gives every other order, and a negative fractional one too where
 * `Y_(-n)` overflows or `|x|` is subnormal. A negative `x` uses
 * `J_n(-x) = (-1)^n J_n(x)`, which requires an integer `n`; C++ reports a
 * domain error for every `x < 0`. At `x = 0` the result is `1` for `n = 0`,
 * and TSTL throws for any other `n`, where C++ returns `0` for `n > 0` and
 * `NaN` for a `NaN` order.
 *
 * The result is `0` for an infinite `x` or `n = Infinity`, and `NaN` for
 * `n = -Infinity`. From `|x| = 1` it is `NaN` where the evaluation would take
 * more than `1e6` recurrence steps: for `|n| >= 1e6 + 1/2` when `|x| < 2`, and
 * for `|n| - |x| >= 1e6 - 1/2` otherwise. Where `|x| >= 1`, except where
 * `|x| >= 1000` and `n² < |x| / 4`, the result comes through a continued
 * fraction, so its error grows with `|x|`, to about `1e-7` of the amplitude
 * `√(J_n² + Y_n²)` at `|x| = 1e5`. The fraction stops after `1e6` terms, so
 * such a result is wrong once `|x| - |n|` exceeds about `1e6`:
 * `cyl_bessel_j(553, 1.2e6)` is `-4.63e-4`, where `J_553(1.2e6)` is
 * `-6.45e-4`. C++ leaves `n >= 128` implementation-defined.
 *
 * C++ returns `NaN` for every `NaN` argument. TSTL throws for a `NaN` `n` with
 * `x <= 0`.
 *
 * @param n Order.
 * @param x Argument.
 * @throws {@link InvalidArgument} when `x < 0` and `n` is neither an integer
 * nor infinite, or when `x = 0` and `n` is not `0`.
 * @see https://en.wikipedia.org/wiki/Bessel_function#Bessel_functions_of_the_first_kind:_J.CE.B1
 * @see https://dlmf.nist.gov/10.4.E1
 * @see https://dlmf.nist.gov/10.2.E3
 */
export function cyl_bessel_j(n: number, x: number): number {
  // VALIDATION
  if (x < 0 && Math.floor(n) !== n)
    throw new InvalidArgument(
      `Error on std.cyl_bessel_j(): n must be integer when x is negative -> (n = ${n}, x = ${x}).`,
    );
  else if (x === 0 && n !== 0)
    throw new InvalidArgument(
      `Error on std.cyl_bessel_j(): n must be zero when x is zero -> (n = ${n}, x = ${x}).`,
    );

  // COMPUTATION
  if (x === 0) return 1;
  else if (x < 0) return _Parity(n) * cyl_bessel_j(n, -x);
  else if (x === Infinity || n === Infinity)
    // J_n(x) TENDS TO 0 AS x OR n GROWS, BUT NOT ALONG n = -Infinity
    return n > -Infinity && x >= 0 ? 0 : NaN;
  else if (x < BesselSeries.LIMIT && Number.isInteger(n))
    return n < 0
      ? _Parity(n) * BesselSeries.evaluate(-n, x, -1)
      : BesselSeries.evaluate(n, x, -1);
  else if (x < BesselSeries.LIMIT && n >= 0)
    return BesselSeries.evaluate(n, x, -1);
  else if (n >= 0) return _Bessel_jy(n, x)[0];
  else if (Number.isInteger(n)) return _Parity(n) * _Bessel_jy(-n, x)[0];

  // J_(-v) = cos(vπ) J_v - sin(vπ) Y_v
  const [j, y]: [number, number] = _Bessel_jy(-n, x);
  const value: number = MathUtil.cos_pi(n) * j + MathUtil.sin_pi(n) * y;
  // BELOW x = 1 THE SERIES, WHICH NEEDS NO Y_v, TAKES OVER WHERE Y_v
  // OVERFLOWS, AND WHERE x IS SUBNORMAL AND TEMME'S SERIES FOR Y_v FAILS
  return x < BesselSeries.LIMIT &&
    !(x >= MathUtil.MIN_NORMAL && Number.isFinite(value) && value !== 0)
    ? BesselSeries.evaluate(n, x, -1)
    : value;
}

/**
 * Compute `(-1)^n`.
 *
 * @param n Integer exponent.
 */
function _Parity(n: number): number {
  return n % 2 === 0 ? 1 : -1;
}
