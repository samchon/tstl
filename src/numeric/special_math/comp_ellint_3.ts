//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ellint_3 } from "./ellint_3";

/**
 * Evaluate the complete elliptic integral of the third kind `Π(n, k)`.
 *
 * Equals {@link ellint_3} at `phi = π/2`: `Infinity` at `n = 1` and at
 * `|k| = 1`, except `NaN` at `|k| = 1` with `-1 <= n <= 0`. Where C++ reports
 * a domain error, for `|k| > 1`, TSTL throws. TSTL also throws for `n > 1`,
 * where the integrand has a pole; C++ states no domain for `n`.
 *
 * C++ returns `NaN` for every `NaN` argument. TSTL still throws for `|k| > 1`
 * with a `NaN` `n`, and for `n > 1` with a `NaN` `k`.
 *
 * @param k Modulus in `[-1, 1]`.
 * @param n Characteristic, at most `1`.
 * @throws {@link InvalidArgument} when `|k| > 1` or `n > 1`.
 * @see https://en.wikipedia.org/wiki/Elliptic_integral#Complete_elliptic_integral_of_the_third_kind
 */
export function comp_ellint_3(k: number, n: number): number {
  return ellint_3(k, n, Math.PI / 2);
}
