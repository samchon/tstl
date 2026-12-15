//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";
import { MathUtil } from "../../internal/numeric/MathUtil";
import { tgamma } from "./tgamma";

/**
 * Evaluate the modified cylindrical Bessel function of the first kind, `Iν(x)`.
 *
 * @param n Order of the modified Bessel function.
 * @param x Real argument.
 * @throws {@link InvalidArgument} when `x` is negative and `n` is fractional,
 * or `x` is zero and `n` is nonzero.
 *
 * @reference https://en.wikipedia.org/wiki/Bessel_function#Modified_Bessel_functions:_I.CE.B1_.2C_K.CE.B1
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
  if (n === 0.5) return Math.sqrt(2.0 / (Math.PI * x)) * Math.sinh(x);
  else return _Bessel_i(n, x);
}

const INFINITY = 100; // (1 / 30!) is nearby 0.

function _Bessel_i(v: number, x: number): number {
  return MathUtil.sigma(
    function (k: number): number {
      const numerator: number = Math.pow(x / 2, v + 2 * k);
      const denominator: number = MathUtil.factorial(k) * tgamma(v + k + 1);

      return numerator / denominator;
    },
    0,
    INFINITY,
  );
}
