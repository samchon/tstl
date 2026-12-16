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
 * positive and that quotient is `0`, `NaN` or `Infinity`, the result is
 * `exp(lgamma(x) + lgamma(y) - lgamma(x + y))` instead, which stays finite
 * where a gamma value overflows, as for `beta(1e-300, 1e-300)`, near `2e300`.
 * Positive arguments of which one or both are `Infinity` give `NaN`, where
 * C++ defines the special functions at infinity and the limit is `0`.
 *
 * Arguments outside `x > 0, y > 0`, where C++ reports a domain error, give
 * the quotient of gamma values, which may be negative, infinite or `NaN`. It
 * is `NaN` where `x`, `y` or `x + y` is a negative integer, a pole of `Γ`.
 *
 * @param x First argument.
 * @param y Second argument.
 * @see https://en.wikipedia.org/wiki/Beta_function
 */
export function beta(x: number, y: number): number {
  // A POLE OF Γ AT x, y OR x + y, WHERE tgamma CAN GIVE ±0 INSTEAD OF NaN
  if (_Pole(x) || _Pole(y) || _Pole(x + y)) return NaN;

  const direct: number = (tgamma(x) * tgamma(y)) / tgamma(x + y);
  if (x > 0 && y > 0 && !(direct > 0 && direct < Infinity))
    return Math.exp(lgamma(x) + lgamma(y) - lgamma(x + y));
  return direct;
}

/**
 * Test whether `v` is a negative integer, a pole of `Γ`.
 *
 * @param v Argument.
 */
function _Pole(v: number): boolean {
  return v < 0 && Number.isInteger(v);
}
