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
 * Evaluate the cylindrical Neumann function, also called the Bessel function
 * of the second kind, `Yν(x)`.
 *
 * @param v Order of the Bessel function.
 * @param x Positive real argument.
 * @throws {@link InvalidArgument} when `x <= 0`.
 *
 * @reference https://en.wikipedia.org/wiki/Bessel_function#Bessel_functions_of_the_second_kind:_Y.CE.B1
 */
export function cyl_neumann(v: number, x: number): number {
  if (x <= 0)
    throw new InvalidArgument(
      `Error on std.cyl_neumann(): x must be greater than zero -> (x = ${x}).`,
    );

  if (Number.isNaN(v) || Number.isNaN(x)) return NaN;
  else if (x === Infinity) return 0;
  else if (v >= 0) return _Bessel_jy(v, x)[1];
  else if (Number.isInteger(v))
    return (v % 2 === 0 ? 1 : -1) * _Bessel_jy(-v, x)[1];

  // Y_(-u) = sin(uπ) J_u + cos(uπ) Y_u, WITH u = -v
  const [j, y] = _Bessel_jy(-v, x);
  return MathUtil.cos_pi(v) * y - MathUtil.sin_pi(v) * j;
}
