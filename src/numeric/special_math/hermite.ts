//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";
import { MathUtil } from "../../internal/numeric/MathUtil";
import { _Recurrence } from "../../internal/numeric/_Recurrence";

/**
 * Evaluate the physicists' Hermite polynomial `H_n(x)`.
 *
 * Fractional `n` is rounded down. The result is `NaN` when the rounded `n`
 * exceeds `1e6`; C++ leaves `n >= 128` implementation-defined.
 *
 * Below degree `6565` the recurrence runs without scaling, so a term that
 * overflows makes the result `±Infinity` or `NaN`: `hermite(5, 1e100)` is
 * `Infinity`, but `hermite(6, 1e100)` is `NaN`, and so is
 * `hermite(n, ±Infinity)` for `n >= 3`. From degree `6565` it rescales its
 * terms, so every finite result is kept, such as the `0` of an odd `n` at
 * `x = 0`, and a result beyond the double range, or at an infinite `x`, is
 * `NaN`. A `NaN` `x` gives `1` for a rounded `n` of `0`, where C++ returns
 * `NaN`.
 *
 * @param n Degree, nonnegative.
 * @param x Argument.
 * @throws {@link InvalidArgument} when `n < 0`.
 * @see https://en.wikipedia.org/wiki/Hermite_polynomials
 * @see https://dlmf.nist.gov/18.9#i
 */
export function hermite(n: number, x: number): number {
  // VALIDATE PARAMETER
  if ((n = Math.floor(n)) < 0)
    throw new InvalidArgument(
      `Error on std.hermite(): n must be unsigned integer -> (n = ${n}).`,
    );

  // THE RECURRENCE TAKES n STEPS: A NaN DEGREE, OR ONE THAT NEEDS MORE THAN
  // MAX_ITERATIONS STEPS, THE INFINITE ONE INCLUDED, IS OUT OF REACH
  if (!(n <= MathUtil.MAX_ITERATIONS)) return NaN;
  else if (n === 0) return 1;
  else if (n >= SCALING_DEGREE) {
    // THE RESCALED RECURRENCE KEEPS EVERY FINITE RESULT, AND AN INFINITE
    // ONE, LIKE AN INFINITE x, BECOMES NaN
    const value: number = Number.isFinite(x)
      ? _Recurrence(
          1,
          2 * x,
          n,
          (k: number, current: number, previous: number): number =>
            2 * (x * current - k * previous),
        )
      : NaN;
    return Number.isFinite(value) ? value : NaN;
  }

  // H_(k+1) = 2x H_k - 2k H_(k-1)
  let previous: number = 1;
  let current: number = 2 * x;
  for (let k: number = 1; k < n; ++k) {
    const next: number = 2 * (x * current - k * previous);
    previous = current;
    current = next;
  }
  return current;
}

/**
 * Smallest degree at which the recurrence rescales its terms.
 *
 * Around this degree the former recursive evaluation could exhaust the default
 * call stack of Node.js, depending on the state of the engine. From it on the
 * function gives the result of the scaled recurrence.
 */
const SCALING_DEGREE: number = 6565;
