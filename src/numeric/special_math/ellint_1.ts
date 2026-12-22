//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { Carlson } from "../../internal/numeric/Carlson";
import { _Ellint_delta } from "../../internal/numeric/_Ellint_delta";
import { _Ellint_post_process } from "../../internal/numeric/_Ellint_post_process";

/**
 * Evaluate the incomplete elliptic integral of the first kind `F(phi, k)`.
 *
 * Computes `sin(phi) R_F(cos²(phi), 1 - k² sin²(phi), 1)` for
 * `|phi| <= π/2`. A larger amplitude `mπ + r`, with `|r| <= π/2`, gives
 * `2m K(k) + F(r, k)`. At `|k| = 1` the integral diverges from `|phi| = π/2`
 * on, to an infinity with the sign of `phi`. Where C++ reports a domain error,
 * for `|k| > 1`, TSTL throws.
 *
 * C++ returns `NaN` for every `NaN` argument. TSTL still throws for `|k| > 1`
 * with a `NaN` `phi`.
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
    (sin, cos) => sin * Carlson.rf(cos * cos, _Ellint_delta(k, sin, cos), 1),
  );
}
