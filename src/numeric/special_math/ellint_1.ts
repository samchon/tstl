//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { Carlson } from "../../internal/numeric/Carlson";
import { _Ellint_post_process } from "../../internal/numeric/_Ellint_post_process";

/**
 * Evaluate the incomplete elliptic integral of the first kind.
 *
 * @param k Elliptic modulus in `[-1, 1]`.
 * @param phi Amplitude in radians.
 * @throws {@link InvalidArgument} when `|k| > 1`.
 *
 * @reference https://en.wikipedia.org/wiki/Elliptic_integral#Incomplete_elliptic_integral_of_the_first_kind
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
