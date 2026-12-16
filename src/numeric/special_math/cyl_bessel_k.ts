//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";
import { _Bessel_ik } from "../../internal/numeric/_Bessel_ik";

/**
 * Evaluate the modified cylindrical Bessel function of the second kind `K_n`.
 *
 * A negative `n` uses `K_n = K_(-n)`. TSTL throws for `x <= 0`: C++ reports a
 * domain error for `x < 0` and accepts `x = 0`, where `K_n` is infinite.
 *
 * For a finite positive `x`, the result is `Infinity` for `|n| = Infinity`, and
 * `NaN` for any other `|n| >= 1e6 + 1/2`; C++ leaves `n >= 128`
 * implementation-defined.
 *
 * C++ returns `NaN` for every `NaN` argument. TSTL still throws for a `NaN`
 * `n` with `x <= 0`, returns `0` for it with `x = Infinity`, and returns
 * `Infinity` for a `NaN` `x` with `|n| = Infinity`.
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

  if (x === Infinity) return 0;
  else if (Math.abs(n) === Infinity) return Infinity;

  // K_(-v) = K_v
  return _Bessel_ik(Math.abs(n), x)[1];
}
