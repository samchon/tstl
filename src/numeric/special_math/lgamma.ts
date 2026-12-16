//================================================================
/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { MathUtil } from "../../internal/numeric/MathUtil";
import { tgamma } from "./tgamma";

/**
 * Evaluate the natural logarithm of the gamma function.
 *
 * Returns `log(tgamma(x))`. Past `x = 170` Stirling's series gives it, and
 * below `x = -170` the logarithm of the reflection formula. There the result
 * stays finite where `Γ(x)` is positive, even where `tgamma(x)` overflows or
 * underflows.
 *
 * C++ `std::lgamma` returns `ln|Γ(x)|`, and `Infinity` at the nonpositive
 * integers and at `±Infinity`. TSTL returns `NaN` at `±Infinity`, at `-0`
 * and where `Γ(x)` is negative, such as `lgamma(-0.5)`, except `-Infinity`
 * where `Γ(x)` is negative and `-737.6332191019412 < x <= -141.21514253470363`.
 * At a negative integer it returns the logarithm of {@link tgamma}:
 * `-Infinity` for `-737 <= x <= -142`, and `NaN` otherwise.
 *
 * @param x Argument.
 * @see https://dlmf.nist.gov/5.11.E1
 * @see https://dlmf.nist.gov/5.5.E3
 */
export function lgamma(x: number): number {
  if (x > STIRLING_LIMIT) return _Stirling(x);
  else if (1 - x >= MathUtil.LANCZOS_OVERFLOW && MathUtil.sin_pi(x) < 0)
    // Γ(x) < 0 WHERE THE UNSPLIT LANCZOS EVALUATION OF Γ(1 - x) OVERFLOWS:
    // THE REFLECTION FORMULA GIVES -0, OR NaN PAST LANCZOS_NAN
    return 1 - x < MathUtil.LANCZOS_NAN ? -Infinity : NaN;
  else if (x < -STIRLING_LIMIT && !Number.isInteger(x))
    // tgamma(x) UNDERFLOWS: TAKE THE LOGARITHM OF THE REFLECTION FORMULA,
    // WHERE tgamma(1 - x) > 0 AND sin(pi * x) > 0
    return Math.log(Math.PI / MathUtil.sin_pi(x)) - lgamma(1 - x);
  return Math.log(tgamma(x));
}

/**
 * Evaluate `ln Γ(x)` by Stirling's series.
 *
 * Keeps the terms up to `1 / (1260 x^5)`, which reach double precision past
 * `STIRLING_LIMIT`.
 *
 * @param x Argument above `STIRLING_LIMIT`.
 * @see https://dlmf.nist.gov/5.11.E1
 */
function _Stirling(x: number): number {
  const inverse: number = 1 / x;
  const square: number = inverse * inverse;
  return (
    (x - 0.5) * Math.log(x) -
    x +
    0.5 * Math.log(2 * Math.PI) +
    inverse * (1 / 12 - square * (1 / 360 - square / 1260))
  );
}

/**
 * Argument magnitude beyond which `log(tgamma(x))` is avoided.
 *
 * Only the negative integers still use it beyond this magnitude.
 */
const STIRLING_LIMIT: number = 170;
