//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { Carlson } from "../../internal/numeric/Carlson";
import { _Ellint_post_process } from "../../internal/numeric/_Ellint_post_process";

/**
 * Evaluate the incomplete elliptic integral of the second kind `E(phi, k)`.
 *
 * Computes `s R_F(c², q, 1) - (k²/3) s³ R_D(c², q, 1)`, with `s = sin(phi)`,
 * `c = cos(phi)` and `q = 1 - k² s²`, for `|phi| <= π/2`, and `s` itself at
 * `|k| = 1`. A larger amplitude `mπ + r`, with `|r| <= π/2`, gives
 * `2m E(k) + E(r, k)`. Where C++ reports a domain error, for `|k| > 1`, TSTL
 * throws.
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
 * @see https://en.wikipedia.org/wiki/Elliptic_integral#Incomplete_elliptic_integral_of_the_second_kind
 * @see https://dlmf.nist.gov/19.25.E9
 */
export function ellint_2(k: number, phi: number): number {
  // E(phi, k) = s R_F(c², q, 1) - (k²/3) s³ R_D(c², q, 1), q = 1 - k² s²
  return _Ellint_post_process("ellint_2", k, phi, (sin, cos) => {
    // AT |k| = 1 THE TWO TERMS DIVERGE AT π/2, BUT THEIR DIFFERENCE IS sin(phi)
    if (k * k === 1) return sin;

    const x: number = cos * cos;
    const q: number = 1 - k * k * sin * sin;
    return (
      sin * Carlson.rf(x, q, 1) -
      ((k * k) / 3) * sin * sin * sin * Carlson.rd(x, q, 1)
    );
  });
}
