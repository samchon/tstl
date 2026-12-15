//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { cyl_bessel_j } from "./cyl_bessel_j";

/**
 * Evaluate the spherical Bessel function of the first kind for degree `n`.
 *
 * @param n Nonnegative integer degree.
 * @param x Positive real argument.
 * @throws {@link InvalidArgument} when `x <= 0`.
 *
 * @reference https://en.wikipedia.org/wiki/Bessel_function#Spherical_Bessel_functions:_jn.2C_yn
 */
export function sph_bessel(n: number, x: number): number {
  return Math.sqrt(Math.PI / (2 * x)) * cyl_bessel_j(n + 0.5, x);
}
