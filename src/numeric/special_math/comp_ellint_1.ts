//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ellint_1 } from "./ellint_1";

/**
 * Evaluate the complete elliptic integral of the first kind `K(k)`.
 *
 * Equals {@link ellint_1} at `phi = π/2`: `Infinity` at `|k| = 1`. Where C++
 * reports a domain error, for `|k| > 1`, TSTL throws.
 *
 * @param k Modulus in `[-1, 1]`.
 * @throws {@link InvalidArgument} when `|k| > 1`.
 * @see https://en.wikipedia.org/wiki/Elliptic_integral#Complete_elliptic_integral_of_the_first_kind
 */
export function comp_ellint_1(k: number): number {
  return ellint_1(k, Math.PI / 2);
}
