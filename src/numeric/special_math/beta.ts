//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { MathUtil } from "../../internal/numeric/MathUtil";
import { lgamma } from "./lgamma";
import { tgamma } from "./tgamma";

/**
 * Evaluate the beta function `B(x, y)`.
 *
 * Computes `tgamma(x) * tgamma(y) / tgamma(x + y)`. When `x` and `y` are
 * positive and that quotient is `0`, `NaN`, or `Infinity` with
 * `x + y >= 142.21514253470363`, the result is
 * `exp(lgamma(x) + lgamma(y) - lgamma(x + y))` instead, which stays finite
 * where a gamma value overflows. The quotient stays `Infinity` below that sum,
 * as for `beta(1e-300, 1e-300)`, where `B` is `2e300`. Positive arguments of
 * which one or both are `Infinity` give `NaN`, where C++ defines the special
 * functions at infinity and the limit is `0`.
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
  if (
    x > 0 &&
    y > 0 &&
    !(direct > 0 && (direct < Infinity || x + y < MathUtil.LANCZOS_OVERFLOW))
  )
    return Math.exp(lgamma(x) + lgamma(y) - lgamma(x + y));
  return direct;
}
