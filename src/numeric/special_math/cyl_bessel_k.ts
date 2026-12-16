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
 * A negative `n` uses `K_n = K_(-n)`. TSTL throws for `x <= 0`: C++ reports a
 * domain error for `x < 0` and accepts `x = 0`, where `K_n` is infinite.
 *
 * The result is `0` for `x = Infinity` with a finite `n`, `Infinity` for an
 * infinite `n` with a finite `x`, and `NaN` for both infinite. From `x = 1` it
 * is `NaN` for `|n| >= 1e6 + 1/2`, except where `x >= 1000` and `n² < x`. C++
 * leaves `n >= 128` implementation-defined.
 *
 * From `x = 2` the evaluation carries `e^(-x) I_n(x)` and `e^x K_n(x)`, except
 * where `x >= 1000` and `n² < x`. Where either leaves the range of a double,
 * the result is wrong: `cyl_bessel_k(1000, 500)` is `Infinity` instead of
 * about `e^322`, and `cyl_bessel_k(1e5, 1e5)` is `NaN` instead of `0`.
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

  // K_n(x) VANISHES AS x GROWS AND OVERFLOWS AS |n| DOES: TOGETHER THEY HAVE
  // NO LIMIT
  if (x === Infinity) return Math.abs(n) < Infinity ? 0 : NaN;
  else if (Math.abs(n) === Infinity) return x > 0 ? Infinity : NaN;

  // K_(-v) = K_v
  const v: number = Math.abs(n);
  const k: number = _Bessel_ik(v, x)[1];
  // K HAS NO ROOT: BELOW x = 1 A ZERO OR NaN IS A FAILURE OF THE EVALUATION
  // ABOVE AS x FALLS. IT NEVER FAILS FOR K_0, WHOSE TEMME SERIES HOLDS DOWN
  // TO THE SMALLEST x
  if (!(x < BesselSeries.LIMIT && (k === 0 || Number.isNaN(k)))) return k;
  // K_n(x) ~ Γ(n) (2/x)^n / 2, THE REST SMALLER BY A FACTOR OF x²
  else if (Number.isInteger(v)) return BesselSeries.power(0.5, -v, x, v, 1);

  // K_v = (π/2) (I_(-v) - I_v) / sin(vπ)
  const factor: number = Math.PI / 2 / MathUtil.sin_pi(v);
  return (
    BesselSeries.evaluate(-v, x, 1, factor) -
    BesselSeries.evaluate(v, x, 1, factor)
  );
}
