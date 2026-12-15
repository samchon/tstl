//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";
import { cyl_bessel_i } from "./cyl_bessel_i";

/**
 * Evaluate the modified cylindrical Bessel function of the second kind,
 * `Kν(x)`.
 *
 * @param n Order of the modified Bessel function.
 * @param x Positive real argument.
 * @throws {@link InvalidArgument} when `x <= 0`.
 *
 * @reference https://en.wikipedia.org/wiki/Bessel_function#Modified_Bessel_functions:_I.CE.B1_.2C_K.CE.B1
 */
export function cyl_bessel_k(n: number, x: number): number {
  if (x <= 0)
    throw new InvalidArgument(
      `Error on std.cyl_bessel_k(): requires x > 0 -> (x = ${x}).`,
    );

  return _Bessel_k(n, x);
}

function _Bessel_k(v: number, z: number): number {
  let ret: number = Math.PI / 2;
  ret *= cyl_bessel_i(-v, z) - cyl_bessel_i(v, z);
  ret /= Math.sin(v * Math.PI);

  return ret;
}
