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
 * Evaluate the associated Laguerre polynomial `L_n^m(x)`.
 *
 * Fractional `n` and `m` are rounded down. The result is `NaN` when the
 * rounded `n` exceeds `1e6`; C++ leaves `n >= 128` and `m >= 128`
 * implementation-defined.
 *
 * Every `x` is accepted, where C++ reports a domain error for `x < 0`.
 *
 * Below degree `5941` the recurrence runs without scaling, so a term that
 * overflows makes the result `±Infinity` or `NaN`. An infinite `x` gives `NaN`
 * for `n >= 3`, and `m = Infinity` gives `NaN` for `n >= 2`. From degree
 * `5941` it rescales its terms, so every finite result is kept, and a result
 * beyond the double range, or at an infinite `x` or `m`, is `NaN`. A `NaN` `m`
 * or `x` gives `1` for a rounded `n` of `0`, where C++ returns `NaN` for a
 * `NaN` `x`.
 *
 * @param n Degree, nonnegative.
 * @param m Order, nonnegative.
 * @param x Argument.
 * @throws {@link InvalidArgument} when `n < 0` or `m < 0`.
 * @see https://en.wikipedia.org/wiki/Laguerre_polynomials#Generalized_Laguerre_polynomials
 * @see https://dlmf.nist.gov/18.9#i
 */
export function assoc_laguerre(n: number, m: number, x: number): number {
  // VALIDATE PARAMETERS
  if ((n = Math.floor(n)) < 0 || (m = Math.floor(m)) < 0)
    throw new InvalidArgument(
      `Error on std.assoc_laguerre(): both n and m must be unsigned integer -> (n = ${n}, m = ${m}).`,
    );

  // THE RECURRENCE TAKES n STEPS: A NaN DEGREE, OR ONE THAT NEEDS MORE THAN
  // MAX_ITERATIONS STEPS, THE INFINITE ONE INCLUDED, IS OUT OF REACH
  if (!(n <= MathUtil.MAX_ITERATIONS)) return NaN;
  else if (n === 0) return 1;
  else if (n >= SCALING_DEGREE) {
    // THE RESCALED RECURRENCE KEEPS EVERY FINITE RESULT, AND AN INFINITE
    // ONE, LIKE AN INFINITE x OR m, BECOMES NaN
    const value: number =
      Number.isFinite(x) && m !== Infinity
        ? _Recurrence(
            1,
            1 + m - x,
            n,
            (k: number, current: number, previous: number): number =>
              ((2 * k + 1 + m - x) * current - (k + m) * previous) / (k + 1),
          )
        : NaN;
    return Number.isFinite(value) ? value : NaN;
  }

  // k L_k = (2k - 1 + m - x) L_(k-1) - (k + m - 1) L_(k-2)
  let previous: number = 1;
  let current: number = -x + m + 1;
  for (let k: number = 2; k <= n; ++k) {
    const next: number =
      ((2 * k - 1 + m - x) * current - (k + m - 1) * previous) / k;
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
const SCALING_DEGREE: number = 5941;
