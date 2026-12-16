//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { Carlson } from "../../internal/numeric/Carlson";
import { _Ellint_post_process } from "../../internal/numeric/_Ellint_post_process";

/**
 * Evaluate the incomplete elliptic integral of the first kind `F(phi, k)`.
 *
 * Computes `sin(phi) R_F(cos²(phi), 1 - k² sin²(phi), 1)` for
 * `|phi| <= π/2`. A larger amplitude `mπ + r`, with `|r| <= π/2`, gives
 * `2m K(k) + F(r, k)`. At `|k| = 1` this gives `NaN` instead of `Infinity` for
 * a positive `phi` whose computed `r` is exactly `-π/2`, as for `phi = 3π/2`.
 * Where C++ reports a domain error, for `|k| > 1`, TSTL throws.
 *
 * An infinite `phi` gives `NaN`, except `Infinity` for `phi = Infinity` with a
 * finite `k`.
 *
 * C++ returns `NaN` for every `NaN` argument. TSTL still throws for `|k| > 1`
 * with a `NaN` `phi`, and returns `0` for a `NaN` `phi`, and for a `NaN` `k`
 * with `phi = 0`.
 *
 * @param k Modulus in `[-1, 1]`.
 * @param phi Amplitude in radians.
 * @throws {@link InvalidArgument} when `|k| > 1`.
 * @see https://en.wikipedia.org/wiki/Elliptic_integral#Incomplete_elliptic_integral_of_the_first_kind
 * @see https://dlmf.nist.gov/19.25.E5
 */
export function ellint_1(k: number, phi: number): number {
  // F(phi, k) = sin(phi) R_F(cos²(phi), 1 - k² sin²(phi), 1)
  return _Ellint_post_process(
    "ellint_1",
    k,
    phi,
    (sin, cos) => sin * Carlson.rf(cos * cos, 1 - k * k * sin * sin, 1),
  );
}
