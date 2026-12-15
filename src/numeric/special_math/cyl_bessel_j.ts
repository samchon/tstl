//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";
import { MathUtil } from "../../internal/numeric/MathUtil";
import { _Bessel_jy } from "../../internal/numeric/_Bessel_jy";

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
  if (Number.isNaN(n) || Number.isNaN(x)) return NaN;
  else if (x === 0) return 1;
  else if (x < 0) return _Parity(n) * cyl_bessel_j(n, -x);
  else if (x === Infinity) return 0;
  else if (n >= 0) return _Bessel_jy(n, x)[0];
  else if (Number.isInteger(n)) return _Parity(n) * _Bessel_jy(-n, x)[0];

  // J_(-v) = cos(vπ) J_v - sin(vπ) Y_v
  const [j, y] = _Bessel_jy(-n, x);
  return MathUtil.cos_pi(n) * j + MathUtil.sin_pi(n) * y;
}

/** `(-1)^n` for an integer `n`. */
function _Parity(n: number): number {
  return n % 2 === 0 ? 1 : -1;
}
