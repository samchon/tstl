//================================================================
/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { tgamma } from "./tgamma";

/**
 * Compute the natural logarithm of `tgamma(x)`. A negative gamma value
 * produces `NaN`.
 *
 * @param x Real argument to the underlying gamma function.
 */
export function lgamma(x: number): number {
  return Math.log(tgamma(x));
}
