//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";
import { _Ellint_common_formula } from "../../internal/numeric/_Ellint_common_formula";
import { _Ellint_post_process } from "../../internal/numeric/_Ellint_post_process";

/**
 * Evaluate the incomplete elliptic integral of the third kind.
 *
 * @param k Elliptic modulus in `[-1, 1]`.
 * @param v Characteristic of the integral.
 * @param phi Amplitude in radians.
 * @throws {@link InvalidArgument} when `|k| > 1` or `v > 1 / sin²(phi)`.
 *
 * @reference https://en.wikipedia.org/wiki/Elliptic_integral#Incomplete_elliptic_integral_of_the_third_kind
 */
export function ellint_3(k: number, v: number, phi: number): number {
  // SPECIAL VALIDATIONS ONLY FOR SERIES-3
  const predicator: number = 1 / Math.pow(Math.sin(phi), 2);
  if (v > predicator)
    throw new InvalidArgument(
      `Error on std.ellint_3(): must be v < (1 / sin^2(phi)) -> (v = ${v}, 1 / sin^2(phi) = ${predicator}).`,
    );

  return _Ellint_3(k, v, phi);
}

function _Ellint_3(k: number, v: number, phi: number): number {
  const formula = function (x: number): number {
    let denominator: number = 1 - v * Math.pow(Math.sin(x), 2);
    denominator *= _Ellint_common_formula(k, x);

    return 1.0 / denominator;
  };
  return _Ellint_post_process("ellint_3", k, phi, formula);
}
