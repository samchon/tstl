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
 * Evaluate the incomplete elliptic integral of the third kind `Π(v; phi, k)`.
 *
 * The integrand is `1 / ((1 - v sin²θ) √(1 - k² sin²θ))`, as in C++17. A
 * larger amplitude `mπ + r`, with `|r| <= π/2`, gives
 * `2m Π(v, k) + Π(v; r, k)`, where the complete integral `Π(v, k)` is its
 * Cauchy principal value for `v > 1`.
 *
 * At `|k| = 1` and `|phi| = π/2` the result is the `Infinity` of the sign of
 * `phi` for every `v` but `-Infinity`. Elsewhere, for arguments the call
 * accepts, the result is `NaN` instead of an infinity where the integral
 * diverges: at `|k| = 1` and `|phi| > π/2` when `-1 <= v <= 0` or `v > 1`,
 * and at `|k| = 1` or `v = 1` for a positive `phi` whose computed `r` is
 * exactly `-π/2`, as for `phi = 3π/2`. At
 * `v = 1 / sin²(phi)`, where the integral diverges too, the result depends on
 * rounding: it is `5.94` for `k = 0.5` and `phi = 0.3`, and other amplitudes
 * give `±Infinity` or another finite value of either sign.
 *
 * At `v = -Infinity` the result is `NaN` for `phi >= 2.4704e-319`, and `-0`
 * for a finite negative `phi` when `|k| < 1`. An infinite `phi` gives `NaN`,
 * except `Infinity` for `phi = Infinity` with finite `k` and `v`.
 *
 * Where C++ reports a domain error, for `|k| > 1`, TSTL throws. TSTL also
 * throws for `v > 1 / sin²(phi)`, computed from the given `phi`; C++ states no
 * domain for `v`.
 *
 * C++ returns `NaN` for every `NaN` argument. TSTL still throws for `|k| > 1`
 * with a `NaN` `v` or `phi`, and for `v > 1 / sin²(phi)` with a `NaN` `k`. It
 * returns `0` for a `NaN` `phi`, and for a `NaN` `k` or `v` with `phi = 0`.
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

  // AT |k| = 1 THE COMPLETE INTEGRAL DIVERGES FOR EVERY FINITE v
  if (k * k === 1 && Math.abs(phi) === Math.PI / 2 && v > -Infinity && v <= 1)
    return Math.sign(phi) * Infinity;
  else if (
    v === -Infinity &&
    k * k <= 1 &&
    (phi >= NAN_LIMIT || (phi < 0 && phi > -Infinity && k * k < 1))
  )
    // THE INTEGRAND VANISHES WHERE sin² > 0 BUT IS NaN AT sin = 0, WHERE
    // THE INTEGRATION OF A POSITIVE AMPLITUDE STARTS
    return phi > 0 ? NaN : -0;

  return _Ellint_post_process(
    "ellint_3",
    k,
    phi,
    (sin, cos) =>
      // THE VALIDATION LEAVES 1 - v sin² < 0 ONLY TO THE COMPLETE INTEGRAL
      1 - v * sin * sin < 0
        ? _Complete_principal_value(k, v)
        : _Pi(k, v, sin, cos),
    v,
  );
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

/**
 * Smallest positive amplitude at which `v = -Infinity` gives `NaN`.
 */
const NAN_LIMIT: number = 2.4704e-319;
