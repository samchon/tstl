//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ellint_2 } from "./ellint_2";

/**
 * Evaluate the complete elliptic integral of the second kind `E(k)`.
 *
 * Equals {@link ellint_2} at `phi = π/2`: `1` at `|k| = 1`. Where C++ reports
 * a domain error, for `|k| > 1`, TSTL throws.
 *
 * @param k Modulus in `[-1, 1]`.
 * @throws {@link InvalidArgument} when `|k| > 1`.
 * @see https://en.wikipedia.org/wiki/Elliptic_integral#Complete_elliptic_integral_of_the_second_kind
 */
export function comp_ellint_2(k: number): number {
  return ellint_2(k, Math.PI / 2);
}
