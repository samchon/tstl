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
 * Evaluate the modified cylindrical Bessel function of the second kind `K_n`.
 *
 * Ports Boost.Math's `bessel_ik`: the first terms of the asymptotic expansion
 * for `x` large beside `n`, and otherwise Temme's series up to `x = 2` or
 * Steed's continued fraction above it, with a recurrence over the order.
 * Where `e^(-x)` leaves the range of a double, the evaluation carries
 * `e^x K_n(x)` scaled by powers of two. A negative `n` uses `K_n = K_(-n)`.
 * TSTL throws for `x <= 0`: C++ reports a domain error for `x < 0` and accepts
 * `x = 0`, where `K_n` is infinite.
 *
 * The result is `0` for `x = Infinity` with a finite `n`, `Infinity` for an
 * infinite `n` with a finite `x`, and `NaN` for both infinite. From `x = 1` it
 * is `NaN`, where Boost reports an evaluation error, for `|n|` beyond
 * `2^31 - 1`. The recurrence takes about `|n|` steps. C++ leaves `n >= 128`
 * implementation-defined.
 *
 * C++ returns `NaN` for every `NaN` argument. TSTL still throws for a `NaN`
 * `n` with `x <= 0`.
 *
 * @param n Order.
 * @param x Argument, positive.
 * @throws {@link InvalidArgument} when `x <= 0`.
 * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/detail/bessel_ik.hpp
 * @see https://en.wikipedia.org/wiki/Bessel_function#Modified_Bessel_functions:_I.CE.B1_.2C_K.CE.B1
 * @see https://dlmf.nist.gov/10.27.E3
 */
export function cyl_bessel_k(n: number, x: number): number {
  if (x <= 0)
    throw new InvalidArgument(
      `Error on std.cyl_bessel_k(): requires x > 0 -> (x = ${x}).`,
    );

  // K_n(x) VANISHES AS x GROWS AND OVERFLOWS AS |n| DOES: TOGETHER THEY HAVE
  // NO LIMIT
  if (x === Infinity) return Math.abs(n) < Infinity ? 0 : NaN;
  else if (Math.abs(n) === Infinity) return x > 0 ? Infinity : NaN;

  // K_(-v) = K_v
  const v: number = Math.abs(n);
  const k: number = _Bessel_ik(v, x, false)[1];
  // THE EVALUATION REFUSES AN ORDER BEYOND THE LARGEST int: BELOW x = 1,
  // WHERE K_v OVERFLOWS, THE SERIES STILL GIVES THE LIMIT
  if (!(x < BesselSeries.LIMIT && Number.isNaN(k))) return k;
  // K_n(x) ~ Γ(n) (2/x)^n / 2, THE REST SMALLER BY A FACTOR OF x²
  else if (Number.isInteger(v)) return BesselSeries.power(0.5, -v, x, v, 1);

  // K_v = (π/2) (I_(-v) - I_v) / sin(vπ)
  const factor: number = Math.PI / 2 / MathUtil.sin_pi(v);
  return (
    BesselSeries.evaluate(-v, x, 1, factor) -
    BesselSeries.evaluate(v, x, 1, factor)
  );
}
