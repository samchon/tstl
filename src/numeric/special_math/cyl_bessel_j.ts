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
 * Evaluate the cylindrical Bessel function of the first kind, `Jν(x)`.
 *
 * @param n Order of the Bessel function.
 * @param x Real argument.
 * @throws {@link InvalidArgument} when `x` is negative and `n` is fractional,
 * or `x` is zero and `n` is nonzero.
 *
 * @reference https://en.wikipedia.org/wiki/Bessel_function#Bessel_functions_of_the_first_kind:_J.CE.B1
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
  if (n === Math.floor(n)) return _J_int(n, x);
  else return _J_positive(n, x);
}

const INFINITY = 100; // (1 / 30!) is nearby 0.

function _J_int(n: number, x: number): number {
  if (n < 0) return Math.pow(-1, n) * _J_positive(-n, x);
  else return _J_positive(n, x);
}

function _J_positive(v: number, x: number): number {
  const sigma: number = MathUtil.sigma(
    function (k: number): number {
      let ret: number = Math.pow(-1, k) * Math.pow(x / 2, v + 2 * k);
      ret /= MathUtil.factorial(k) * tgamma(v + k + 1);

      return ret;
    },
    0,
    INFINITY,
  );

  return sigma;
}
