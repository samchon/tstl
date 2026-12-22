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
 * @param func Name of the public function, for the error message.
 * @param k Elliptic modulus.
 * @param phi Amplitude in radians.
 * @param integral Integral from `0` to an amplitude in `[-π/2, π/2]`, given
 * that amplitude's sine and cosine.
 * @returns The integral from `0` to `phi`.
 * @throws {@link InvalidArgument} when `|k| > 1`.
 */
export function _Ellint_post_process(
  func: string,
  k: number,
  phi: number,
  integral: (sin: number, cos: number) => number,
): number {
  if (Math.abs(k) > 1)
    throw new InvalidArgument(
      `Error on std.${func}(): must be |k| <= 1 -> (k = ${k}).`,
    );

  if (Math.abs(phi) <= Math.PI / 2) return _Reduced(phi, integral);

  const turns: number = Math.round(phi / Math.PI);
  // AN INFINITE AMPLITUDE LEAVES NO REMAINDER (∞ - ∞ WOULD BE NaN): ITS
  // LIMIT IS CARRIED BY THE TURNS ALONE
  const remainder: number = Number.isFinite(phi) ? phi - turns * Math.PI : 0;
  const complete: number = integral(1, 0);
  // AN INFINITE COMPLETE INTEGRAL OUTWEIGHS THE REMAINDER, WHICH DIVERGES THE
  // OTHER WAY WHERE IT IS EXACTLY -π/2 (∞ - ∞ WOULD BE NaN)
  if (Math.abs(complete) === Infinity) return Math.sign(turns) * complete;
  return 2 * turns * complete + _Reduced(remainder, integral);
}

/**
 * Evaluate the integral at an amplitude in `[-π/2, π/2]`.
 *
 * Passes a cosine of exactly `0` at `±π/2`. At `phi = ±0` it passes a sine of
 * `+0`, so `integral` must give `+0` there for every valid argument.
 *
 * @param phi Amplitude in radians, in `[-π/2, π/2]`.
 * @param integral Integral from `0` to `phi`, given its sine and cosine.
 * @returns The integral from `0` to `phi`.
 */
function _Reduced(
  phi: number,
  integral: (sin: number, cos: number) => number,
): number {
  // AN EMPTY RANGE GIVES +0 AT EITHER ZERO, AND STILL CALLS integral SO THAT
  // A NaN ARGUMENT GIVES NaN
  if (phi === 0) return integral(0, 1);
  // cos(π/2) IS NOT EXACTLY ZERO IN DOUBLES; THE COMPLETE INTEGRAL NEEDS IT
  // TO BE
  if (Math.abs(phi) === Math.PI / 2) return Math.sign(phi) * integral(1, 0);
  return integral(Math.sin(phi), Math.cos(phi));
}
