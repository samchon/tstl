//================================================================
/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { MathUtil } from "../../internal/numeric/MathUtil";
import { tgamma } from "./tgamma";

/**
 * Compute the natural logarithm of `tgamma(x)`. A negative gamma value
 * produces `NaN`.
 *
 * The logarithm stays finite where `tgamma(x)` itself overflows or
 * underflows.
 *
 * @param x Real argument to the underlying gamma function.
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
 * Stirling's series, accurate to double precision past {@link STIRLING_LIMIT}.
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

const STIRLING_LIMIT: number = 170;
