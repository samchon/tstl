//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";
import { Carlson } from "../../internal/numeric/Carlson";
import { _Ellint_post_process } from "../../internal/numeric/_Ellint_post_process";

/**
 * Evaluate the incomplete elliptic integral of the third kind.
 *
 * When `v > 1` and `|phi| > π/2`, the integrand passes a pole, and the result
 * is the Cauchy principal value.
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

  return _Ellint_post_process("ellint_3", k, phi, (sin, cos) =>
    // THE VALIDATION LEAVES 1 - v sin² < 0 ONLY TO THE COMPLETE INTEGRAL
    1 - v * sin * sin < 0
      ? _Complete_principal_value(k, v)
      : _Pi(k, v, sin, cos),
  );
}

/**
 * `Π(v; phi, k) = s R_F(c², q, 1) + (v/3) s³ R_J(c², q, 1, 1 - v s²)`,
 * `q = 1 - k² s²`.
 */
function _Pi(k: number, v: number, sin: number, cos: number): number {
  const x: number = cos * cos;
  const q: number = 1 - k * k * sin * sin;
  if (v < -1) {
    // THE TWO TERMS BELOW CANCEL AS v -> -INFINITY; DLMF 19.21.12 MOVES
    // p = 1 - v s² INTO R_C, WHERE BOTH TERMS ARE POSITIVE, AND R_C'S
    // HOMOGENEITY KEEPS THE LARGE p OUT OF ITS ARGUMENTS. NEAR v = 0 THE
    // k² s² / v IN r WOULD OVERFLOW, SO THE IDENTITY IS KEPT TO v < -1
    const p: number = 1 - v * sin * sin;
    const r: number = 1 - (k * k * sin * sin) / v;
    return (
      (sin * Carlson.rc((x * q) / p, r)) / Math.sqrt(p) -
      ((k * k * sin * sin * sin) / (3 * v)) * Carlson.rj(x, q, 1, r)
    );
  }
  return (
    sin * Carlson.rf(x, q, 1) +
    (v / 3) * sin * sin * sin * Carlson.rj(x, q, 1, 1 - v * sin * sin)
  );
}

/**
 * Principal value of the complete integral for `v > 1`:
 * `Π(v, k) = K(k) - Π(k²/v, k)`.
 *
 * @reference https://dlmf.nist.gov/19.6.E5
 */
function _Complete_principal_value(k: number, v: number): number {
  return _Pi(k, 0, 1, 0) - _Pi(k, (k * k) / v, 1, 0);
}
