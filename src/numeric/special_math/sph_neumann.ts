//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { cyl_neumann } from "./cyl_neumann";

/**
 * Evaluate the spherical Neumann function for degree `n`.
 *
 * @param n Nonnegative integer degree.
 * @param x Positive real argument.
 * @throws {@link InvalidArgument} when `x <= 0`.
 *
 * @reference https://en.wikipedia.org/wiki/Bessel_function#Spherical_Bessel_functions:_jn.2C_yn
 */
export function sph_neumann(n: number, x: number): number {
  let ret: number = Math.sqrt(Math.PI / (2 * x));
  ret *= cyl_neumann(n + 0.5, x);

  return ret;
}
