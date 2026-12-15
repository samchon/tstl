//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { lgamma } from "./lgamma";
import { tgamma } from "./tgamma";

/**
 * Evaluate the beta function `B(x, y)`.
 *
 * Computes `tgamma(x) * tgamma(y) / tgamma(x + y)`. When `x` and `y` are
 * positive and that quotient is not a positive finite number, the result is
 * `exp(lgamma(x) + lgamma(y) - lgamma(x + y))` instead, which stays finite
 * where a gamma value overflows but loses relative accuracy as `x + y` grows:
 * `beta(1e20, 1)` is `1`, not `1e-20`. Positive arguments of which one or both
 * are `Infinity` give `NaN`, though the limit is `0`; the C++ standard leaves
 * infinite arguments unspecified.
 *
 * Arguments outside `x > 0, y > 0`, where C++ reports a domain error, give
 * the quotient of gamma values, which may be negative, infinite or `NaN`.
 *
 * @param x First argument.
 * @param y Second argument.
 * @see https://en.wikipedia.org/wiki/Beta_function
 */
export function beta(x: number, y: number): number {
  const direct: number = (tgamma(x) * tgamma(y)) / tgamma(x + y);
  if (x > 0 && y > 0 && !(direct > 0 && direct < Infinity))
    return Math.exp(lgamma(x) + lgamma(y) - lgamma(x + y));
  return direct;
}
