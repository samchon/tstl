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
 * `I_n = I_(-n) - (2/π) sin(nπ) K_(-n)`. Below `|x| = 1` the power series
 * gives every other order, and a negative fractional one too where `K_(-n)`
 * overflows or `|x|` is subnormal. A negative `x` uses
 * `I_n(-x) = (-1)^n I_n(x)`, which requires an integer `n`; C++ reports a
 * domain error for every `x < 0`. At `x = 0` the result is `1` for `n = 0`,
 * and TSTL throws for any other `n`, where C++ returns `0` for `n > 0` and
 * `NaN` for a `NaN` order.
 *
 * The result is `±Infinity` for an infinite `x` with a finite `n`, `0` for
 * `n = Infinity` with a finite `x`, and `NaN` for `n = -Infinity` or for both
 * infinite. From `|x| = 1` it is `NaN` for `|n| >= 1e6 + 1/2`, except where
 * `|x| >= 1000` and `n² < |x|`. C++ leaves `n >= 128` implementation-defined.
 *
 * From `|x| = 2` the evaluation carries `e^(-x) I_n(x)` and `e^x K_n(x)`,
 * except where `|x| >= 1000` and `n² < |x|`. Where either leaves the range of a
 * double, the result is wrong: `cyl_bessel_i(1000, 500)` is `0` instead of
 * about `e^-330`, and `cyl_bessel_i(1e5, 1e5)` is `NaN` instead of `Infinity`.
 *
 * C++ returns `NaN` for every `NaN` argument. TSTL throws for a `NaN` `n` with
 * `x <= 0`.
 *
 * @param n Order.
 * @param x Argument.
 * @throws {@link InvalidArgument} when `x < 0` and `n` is neither an integer
 * nor infinite, or when `x = 0` and `n` is not `0`.
 * @see https://en.wikipedia.org/wiki/Bessel_function#Modified_Bessel_functions:_I.CE.B1_.2C_K.CE.B1
 * @see https://dlmf.nist.gov/10.27.E2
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
  else if (x < 0) return (n % 2 === 0 ? 1 : -1) * cyl_bessel_i(n, -x);
  // I_n(x) GROWS WITHOUT BOUND IN x AND VANISHES AS n GROWS: TOGETHER, OR
  // ALONG n = -Infinity, THEY HAVE NO LIMIT
  else if (x === Infinity) return Math.abs(n) < Infinity ? Infinity : NaN;
  else if (n === Infinity) return x >= 0 ? 0 : NaN;
  else if (x < BesselSeries.LIMIT && (n >= 0 || Number.isInteger(n)))
    return BesselSeries.evaluate(Math.abs(n), x, 1);
  else if (n >= 0 || Number.isInteger(n)) return _Bessel_ik(Math.abs(n), x)[0];

  // I_(-v) = I_v + (2/π) sin(vπ) K_v
  const [i, k]: [number, number] = _Bessel_ik(-n, x);
  const value: number = i - (2 / Math.PI) * MathUtil.sin_pi(n) * k;
  // BELOW x = 1 THE SERIES, WHICH NEEDS NO K_v, TAKES OVER WHERE K_v
  // OVERFLOWS, AND WHERE x IS SUBNORMAL AND TEMME'S SERIES FOR K_v FAILS
  return x < BesselSeries.LIMIT &&
    !(x >= MathUtil.MIN_NORMAL && Number.isFinite(value) && value !== 0)
    ? BesselSeries.evaluate(n, x, 1)
    : value;
}
