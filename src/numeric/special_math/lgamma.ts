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
 * below `x = -170` the logarithm of the reflection formula, so the result
 * stays finite there, where `tgamma(x)` overflows or underflows. For a
 * positive `x` below about `5.6e-309`, `tgamma(x)` overflows and the result
 * is `Infinity`, where `ln Γ(x)` is about `-ln x`.
 *
 * C++ `std::lgamma` returns `ln|Γ(x)|`, and `Infinity` at the nonpositive
 * integers and at `±Infinity`. TSTL returns `NaN` where `Γ(x)` is negative,
 * such as `lgamma(-0.5)`, and at the negative integers, `-0` and `-Infinity`.
 *
 * @param x Argument.
 * @see https://dlmf.nist.gov/5.11.E1
 * @see https://dlmf.nist.gov/5.5.E3
 */
export function lgamma(x: number): number {
  if (x === Infinity) return Infinity;
  else if (x > STIRLING_LIMIT) return _Stirling(x);
  else if (x < -STIRLING_LIMIT && !Number.isInteger(x)) {
    // tgamma(x) UNDERFLOWS: TAKE THE LOGARITHM OF THE REFLECTION FORMULA,
    // WHERE tgamma(1 - x) > 0 LEAVES THE SIGN TO sin(pi * x)
    const sin: number = MathUtil.sin_pi(x);
    if (sin < 0) return NaN;
    return Math.log(Math.PI / sin) - lgamma(1 - x);
  }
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
