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
 * The recurrence rescales its terms, so a finite `x` gives every finite
 * result, and `±Infinity` of the true sign where `H_n(x)` overflows, as for
 * `hermite(6, 1e100)`. An infinite `x` gives `NaN` for `n >= 3`, where
 * `H_n(x)` tends to `±Infinity`. A `NaN` `x` gives `1` for a rounded `n` of
 * `0`, where C++ returns `NaN`.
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

  // H_(k+1) = 2x H_k - 2k H_(k-1), WHICH AN INFINITE x CARRIES TO ∞ - ∞
  return _Recurrence(
    1,
    2 * x,
    n,
    (k: number, current: number, previous: number): number =>
      2 * (x * current - k * previous),
  );
}
