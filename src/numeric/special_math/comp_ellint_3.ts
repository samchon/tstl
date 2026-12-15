//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ellint_3 } from "./ellint_3";

/**
 * Evaluate the complete elliptic integral of the third kind.
 *
 * @param k Elliptic modulus in `[-1, 1]`.
 * @param n Characteristic of the complete integral.
 * @throws {@link InvalidArgument} when `|k| > 1` or `n > 1`.
 *
 * @reference https://en.wikipedia.org/wiki/Elliptic_integral#Complete_elliptic_integral_of_the_third_kind
 */
export function comp_ellint_3(k: number, n: number): number {
  return ellint_3(k, n, Math.PI / 2);
}
