//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { _Ellint_common_formula } from "../../internal/numeric/_Ellint_common_formula";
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
  // FORMULA OF INTEGRAL
  const formula = function (x: number): number {
    return 1.0 / _Ellint_common_formula(k, x);
  };
  return _Ellint_post_process("ellint_1", k, phi, formula);
}
