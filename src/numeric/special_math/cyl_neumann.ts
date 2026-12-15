//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";
import { cyl_bessel_j } from "./cyl_bessel_j";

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

  const numerator: number =
    cyl_bessel_j(v, x) * Math.cos(v * Math.PI) - cyl_bessel_j(-v, x);
  const denominator: number = Math.sin(v * Math.PI);

  return numerator / denominator;
}
