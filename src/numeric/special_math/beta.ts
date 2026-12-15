//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { lgamma } from "./lgamma";
import { tgamma } from "./tgamma";

/**
 * Evaluate the beta function for `x` and `y`.
 *
 * When a gamma value overflows for positive arguments, the quotient is taken
 * through {@link lgamma} instead, so the result stays finite.
 *
 * @param x First argument to the beta function.
 * @param y Second argument to the beta function.
 * @returns `tgamma(x) * tgamma(y) / tgamma(x + y)`.
 *
 * @reference https://en.wikipedia.org/wiki/Beta_function
 */
export function beta(x: number, y: number): number {
  const direct: number = (tgamma(x) * tgamma(y)) / tgamma(x + y);
  if (x > 0 && y > 0 && !(direct > 0 && direct < Infinity))
    return Math.exp(lgamma(x) + lgamma(y) - lgamma(x + y));
  return direct;
}
