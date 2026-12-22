//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";
import { Carlson } from "../../internal/numeric/Carlson";
import { _Ellint_delta } from "../../internal/numeric/_Ellint_delta";
import { _Ellint_post_process } from "../../internal/numeric/_Ellint_post_process";

/**
 * Evaluate the incomplete elliptic integral of the third kind `Π(v; phi, k)`.
 *
 * The integrand is `1 / ((1 - v sin²θ) √(1 - k² sin²θ))`, as in C++17. A
 * larger amplitude `mπ + r`, with `|r| <= π/2`, gives
 * `2m Π(v, k) + Π(v; r, k)`, where the complete integral `Π(v, k)` is its
 * Cauchy principal value for `v > 1`.
 *
 * The integral diverges at `|k| = 1` or `v = 1` from `|phi| = π/2` on, and at
 * `v = 1 / sin²(phi)`, computed from the given `phi`. The result is then an
 * infinity with the sign of `phi`, or with that of `r` for `v > 1` past
 * `|phi| = π/2`. At `|k| = 1` and `v > 1` past `|phi| = π/2`, the principal
 * value diverges to the infinity of the opposite sign.
 *
 * Where C++ reports a domain error, for `|k| > 1`, TSTL throws. TSTL also
 * throws for `v > 1 / sin²(phi)`, computed from the given `phi`; C++ states no
 * domain for `v`.
 *
 * C++ returns `NaN` for every `NaN` argument. TSTL still throws for `|k| > 1`
 * with a `NaN` `v` or `phi`, and for `v > 1 / sin²(phi)` with a `NaN` `k`.
 *
 * @param k Modulus in `[-1, 1]`.
 * @param v Characteristic, at most `1 / sin²(phi)`.
 * @param phi Amplitude in radians.
 * @throws {@link InvalidArgument} when `|k| > 1` or `v > 1 / sin²(phi)`.
 * @see https://en.wikipedia.org/wiki/Elliptic_integral#Incomplete_elliptic_integral_of_the_third_kind
 * @see https://dlmf.nist.gov/19.25.E14
 */
export function ellint_3(k: number, v: number, phi: number): number {
  // SPECIAL VALIDATIONS ONLY FOR SERIES-3
  const predicator: number = 1 / Math.pow(Math.sin(phi), 2);
  if (v > predicator)
    throw new InvalidArgument(
      `Error on std.ellint_3(): must be v < (1 / sin^2(phi)) -> (v = ${v}, 1 / sin^2(phi) = ${predicator}).`,
    );

  return _Ellint_post_process("ellint_3", k, phi, (sin, cos) => {
    // AN EMPTY RANGE INTEGRATES TO ZERO, ALSO FOR AN INFINITE v, WHERE
    // v sin² WOULD BE NaN. A NaN k OR v FAILS THE BOUNDS
    if (sin === 0) return Math.abs(k) <= 1 && v <= Infinity ? sin : NaN;
    // AT |k| = 1 THE INTEGRAND GROWS AS 1 / ((1 - v) cos θ) UP TO π/2
    if (Math.abs(k) === 1 && cos === 0 && !Number.isNaN(v))
      return v > 1 ? -Infinity : Infinity;
    // THE AMPLITUDE LIES AT THE POLE, WHICH ROUNDING WOULD MISS. AT v = 1 THE
    // POLE IS π/2 ITSELF, WHERE 1 - v sin² IS EXACTLY ZERO
    if (v > 1 && v === predicator && cos !== 0 && !Number.isNaN(k))
      return sin * Infinity;
    // THE VALIDATION LEAVES 1 - v sin² < 0 ONLY TO THE COMPLETE INTEGRAL
    return 1 - v * sin * sin < 0
      ? _Complete_principal_value(k, v)
      : _Pi(k, v, sin, cos);
  });
}

/**
 * Evaluate `Π(v; phi, k)` for `|phi| <= π/2` from the sine and the cosine.
 *
 * Computes `s R_F(c², q, 1) + (v/3) s³ R_J(c², q, 1, 1 - v s²)`, with
 * `s = sin(phi)`, `c = cos(phi)` and `q = 1 - k² s²`. For `v < -1` the two
 * terms cancel, so DLMF 19.21.12 moves `1 - v s²` into `R_C` instead.
 *
 * @param k Modulus in `[-1, 1]`.
 * @param v Characteristic, at most `1 / s²`.
 * @param sin Sine of the amplitude.
 * @param cos Cosine of the amplitude.
 * @see https://dlmf.nist.gov/19.25.E14
 * @see https://dlmf.nist.gov/19.21.E12
 */
function _Pi(k: number, v: number, sin: number, cos: number): number {
  const x: number = cos * cos;
  const q: number = _Ellint_delta(k, sin, cos);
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
 * Evaluate the principal value of the complete integral `Π(v, k)` for `v > 1`.
 *
 * Computes `K(k) - Π(k²/v, k)`.
 *
 * @param k Modulus in `[-1, 1]`.
 * @param v Characteristic, above `1`.
 * @see https://dlmf.nist.gov/19.6.E5
 */
function _Complete_principal_value(k: number, v: number): number {
  return _Pi(k, 0, 1, 0) - _Pi(k, (k * k) / v, 1, 0);
}
