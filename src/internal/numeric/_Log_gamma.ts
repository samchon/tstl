//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { lgamma } from "../../numeric/special_math/lgamma";
import { MathUtil } from "./MathUtil";

/**
 * Evaluate `ln|Γ(x)|` and the sign of `Γ(x)`.
 *
 * A negative `x` takes the logarithm of the reflection formula
 * `Γ(x) = π / (sin(πx) Γ(1 - x))`.
 *
 * @param x Argument, other than a nonpositive integer.
 * @returns `[ln|Γ(x)|, sign of Γ(x)]`.
 * @see https://dlmf.nist.gov/5.5.E3
 */
export function _Log_gamma(x: number): [number, number] {
  if (x > 0) return [lgamma(x), 1];
  const sin: number = MathUtil.sin_pi(x);
  return [Math.log(Math.PI / Math.abs(sin)) - lgamma(1 - x), Math.sign(sin)];
}
