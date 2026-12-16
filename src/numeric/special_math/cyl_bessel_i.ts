//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";
import { BesselSeries } from "../../internal/numeric/BesselSeries";
import { _Bessel_ik } from "../../internal/numeric/_Bessel_ik";

/**
 * Evaluate the modified cylindrical Bessel function of the first kind `I_n(x)`.
 *
 * Below `|x| = 1` the power series gives every order. From there the
 * evaluation ports Boost.Math's `bessel_ik`: the power series for `|x|` small
 * beside `n`, and otherwise the continued fraction for `I_(n+1) / I_n` with
 * the Wronskian of `K`, which comes from Temme's series or Steed's continued
 * fraction and a recurrence over the order. Where `|x| >= 1000` and
 * `n² < |x|`, `I_n` overflows and the result is `Infinity`. A negative integer
 * `n` uses `I_n = I_(-n)`, and a negative fractional one
 * `I_n = I_(-n) - (2/π) sin(nπ) K_(-n)`. A negative `x` uses
 * `I_n(-x) = (-1)^n I_n(x)`, which requires an integer `n`; C++ reports a
 * domain error for every `x < 0`. At `x = 0` the result is `1` for `n = 0`,
 * and TSTL throws for any other `n`, where C++ returns `0` for `n > 0` and
 * `NaN` for a `NaN` order.
 *
 * The result is `±Infinity` for an infinite `x` with a finite `n`, `0` for
 * `n = Infinity` with a finite `x`, and `NaN` for `n = -Infinity` or for both
 * infinite. From `|x| = 1` it is `NaN`, where Boost reports a rounding error,
 * for `|n|` beyond `2^31 - 1`, except where the power series applies, with
 * `|x| < |n| / 4` and `n` positive or an integer, and where `|x| >= 1000` and
 * `n² < |x|`. The recurrence over the order, which the power series does not
 * need, takes about `|n|` steps. C++ leaves `n >= 128` implementation-defined.
 *
 * C++ returns `NaN` for every `NaN` argument. TSTL throws for a `NaN` `n` with
 * `x <= 0`.
 *
 * @param n Order.
 * @param x Argument.
 * @throws {@link InvalidArgument} when `x < 0` and `n` is neither an integer
 * nor infinite, or when `x = 0` and `n` is not `0`.
 * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/detail/bessel_ik.hpp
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
  else if (x < BesselSeries.LIMIT)
    return BesselSeries.evaluate(Number.isInteger(n) ? Math.abs(n) : n, x, 1);
  // I_v(x) ~ e^(x - v²/2x) / √(2πx) OVERFLOWS FROM x = 1000 WITH v² < x
  else if (x >= OVERFLOW_LIMIT && n * n < x) return Infinity;
  else if (n >= 0 || Number.isInteger(n))
    return _Bessel_ik(Math.abs(n), x, true)[0];
  // A NEGATIVE FRACTIONAL ORDER REFLECTS IN THE EVALUATION:
  // I_(-v) = I_v + (2/π) sin(vπ) K_v
  return _Bessel_ik(n, x, true)[0];
}

/**
 * Argument from which `I_n(x)` overflows for `n² < x`.
 */
const OVERFLOW_LIMIT: number = 1000;
