//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";
import { BesselSeries } from "../../internal/numeric/BesselSeries";
import { _Bessel_jy } from "../../internal/numeric/_Bessel_jy";

/**
 * Evaluate the cylindrical Bessel function of the first kind `J_n(x)`.
 *
 * Below `|x| = 1` the power series gives every order. From there the
 * evaluation ports Boost.Math's `bessel_jy`: the power series, the asymptotic
 * amplitude and phase for `|x|` large beside `n`, Hankel's expansion, and
 * otherwise Temme's series or Steed's continued fractions with recurrences
 * over the order. A negative integer `n` uses `J_n = (-1)^n J_(-n)`, and a
 * negative fractional one `J_n = cos(nπ) J_(-n) + sin(nπ) Y_(-n)`. A negative
 * `x` uses `J_n(-x) = (-1)^n J_n(x)`, which requires an integer `n`; C++
 * reports a domain error for every `x < 0`. At `x = 0` the result is `1` for
 * `n = 0`, and TSTL throws for any other `n`, where C++ returns `0` for
 * `n > 0` and `NaN` for a `NaN` order.
 *
 * The result is `0` for an infinite `x` or `n = Infinity`, and `NaN` for
 * `n = -Infinity`. From `|x| = 1` it is `NaN`, where Boost reports an
 * evaluation error, for `|n|` beyond `2^31 - 1` and where a recurrence over
 * the order would take `1e6` steps or more: `cyl_bessel_j(1e6, 1e6)` is `NaN`.
 * C++ leaves `n >= 128` implementation-defined.
 *
 * C++ returns `NaN` for every `NaN` argument. TSTL throws for a `NaN` `n` with
 * `x <= 0`.
 *
 * @param n Order.
 * @param x Argument.
 * @throws {@link InvalidArgument} when `x < 0` and `n` is neither an integer
 * nor infinite, or when `x = 0` and `n` is not `0`.
 * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/detail/bessel_jy.hpp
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
  else if (x < BesselSeries.LIMIT) return BesselSeries.evaluate(n, x, -1);
  else if (Number.isInteger(n) && n < 0)
    return _Parity(n) * _Bessel_jy(-n, x, true, false)[0];
  // A NEGATIVE FRACTIONAL ORDER REFLECTS IN THE EVALUATION:
  // J_(-v) = cos(vπ) J_v - sin(vπ) Y_v
  return _Bessel_jy(n, x, true, false)[0];
}

/**
 * Compute `(-1)^n`.
 *
 * @param n Integer exponent.
 */
function _Parity(n: number): number {
  return n % 2 === 0 ? 1 : -1;
}
