//================================================================
/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { MathUtil } from "../../internal/numeric/MathUtil";
import { _Gamma } from "../../internal/numeric/_Gamma";

/**
 * Evaluate the gamma function `Γ(x)`.
 *
 * The positive integers up to `23` give `(x - 1)!` exactly. Other arguments
 * from `1/2` use the Lanczos approximation, after `Γ(x) = (x - 1) Γ(x - 1)`
 * reduces an `x > 2` into `(1, 2]`. From `x = 171.6025...` the product of the
 * reduction factors overflows, so the approximation takes `x` unreduced.
 * Arguments below `1/2` use the reflection formula.
 *
 * At a negative integer, where `Γ` has a pole, the reflection formula meets
 * the rounded, nonzero `Math.sin(Math.PI * x)`. The result there is `±0` of
 * its sign for `-737 <= x <= -142`, and `NaN` for the other negative integers.
 *
 * @param x Argument.
 * @returns `Γ(x)`: `±Infinity` at `±0`, `Infinity` for
 * `171.6243769563027 < x < 738.6332191019412`, and `NaN` from
 * `738.6332191019412` and at `±Infinity`.
 * @see https://en.wikipedia.org/wiki/Gamma_function
 * @see https://dlmf.nist.gov/5.5.E3
 */
export function tgamma(x: number): number {
  if (x < 0 && Number.isInteger(x)) {
    // Γ(1 - x) IN THE REFLECTION FORMULA, AS ITS UNSPLIT LANCZOS EVALUATION
    // GIVES IT FROM LANCZOS_OVERFLOW
    const gamma: number =
      1 - x >= MathUtil.LANCZOS_OVERFLOW && 1 - x < MathUtil.LANCZOS_NAN
        ? Infinity
        : NaN;
    return Math.PI / (Math.sin(Math.PI * x) * gamma);
  } else if (x >= MathUtil.LANCZOS_NAN) return NaN;
  return _Gamma(x);
}
