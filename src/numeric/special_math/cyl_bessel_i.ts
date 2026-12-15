//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";
import { MathUtil } from "../../internal/numeric/MathUtil";
import { _Bessel_ik } from "../../internal/numeric/_Bessel_ik";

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
  if (Number.isNaN(n) || Number.isNaN(x)) return NaN;
  else if (x === 0) return 1;
  else if (x < 0) return (n % 2 === 0 ? 1 : -1) * cyl_bessel_i(n, -x);
  else if (x === Infinity) return Infinity;
  else if (n >= 0 || Number.isInteger(n)) return _Bessel_ik(Math.abs(n), x)[0];

  // I_(-v) = I_v + (2/π) sin(vπ) K_v
  const [i, k] = _Bessel_ik(-n, x);
  return i - (2 / Math.PI) * MathUtil.sin_pi(n) * k;
}
