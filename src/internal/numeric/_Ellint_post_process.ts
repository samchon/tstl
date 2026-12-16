//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";

/**
 * Validate an elliptic modulus and evaluate the integral at any amplitude.
 *
 * `integral` only has to cover `|phi| <= π/2`, from `sin(phi)` and
 * `cos(phi)`. Every elliptic integral is odd in `phi` and gains its complete
 * value twice over each half turn, so `I(mπ + r) = 2m I(π/2) + I(r)`.
 *
 * A `NaN` amplitude gives `0` and `-Infinity` gives `NaN`. `Infinity` gives
 * `Infinity` when `k` and `characteristic` are finite, and `NaN` otherwise.
 *
 * @param func Name of the public function, for the error message.
 * @param k Elliptic modulus.
 * @param phi Amplitude in radians.
 * @param integral Integral from `0` to an amplitude in `[-π/2, π/2]`, given
 * that amplitude's sine and cosine.
 * @param characteristic Characteristic of the third kind, `0` for the others.
 * @returns The integral from `0` to `phi`.
 * @throws {@link InvalidArgument} when `|k| > 1`.
 */
export function _Ellint_post_process(
  func: string,
  k: number,
  phi: number,
  integral: (sin: number, cos: number) => number,
  characteristic: number = 0,
): number {
  if (Math.abs(k) > 1)
    throw new InvalidArgument(
      `Error on std.${func}(): must be |k| <= 1 -> (k = ${k}).`,
    );

  if (Math.abs(phi) <= Math.PI / 2) return _Reduced(phi, integral);
  // THE INTEGRAND AT 0 IS 1 FOR FINITE ARGUMENTS, AND NaN OTHERWISE
  else if (phi === Infinity)
    return k * 0 === 0 && characteristic * 0 === 0 ? Infinity : NaN;
  else if (!(phi > -Infinity)) return phi === -Infinity ? NaN : 0;

  const turns: number = Math.round(phi / Math.PI);
  const remainder: number = phi - turns * Math.PI;
  return 2 * turns * integral(1, 0) + _Reduced(remainder, integral);
}

/**
 * Evaluate the integral at an amplitude in `[-π/2, π/2]`.
 *
 * Returns `0` at `phi = 0` without calling `integral`, and passes a cosine of
 * exactly `0` at `±π/2`.
 *
 * @param phi Amplitude in radians, in `[-π/2, π/2]`.
 * @param integral Integral from `0` to `phi`, given its sine and cosine.
 * @returns The integral from `0` to `phi`.
 */
function _Reduced(
  phi: number,
  integral: (sin: number, cos: number) => number,
): number {
  // AN EMPTY RANGE INTEGRATES TO ZERO, EVEN WHERE THE INTEGRAND IS NOT FINITE
  // (AN INFINITE CHARACTERISTIC TIMES sin(0) IS NaN)
  if (phi === 0) return 0;
  // cos(π/2) IS NOT EXACTLY ZERO IN DOUBLES; THE COMPLETE INTEGRAL NEEDS IT
  // TO BE
  if (Math.abs(phi) === Math.PI / 2) return Math.sign(phi) * integral(1, 0);
  return integral(Math.sin(phi), Math.cos(phi));
}
