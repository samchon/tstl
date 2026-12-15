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
 * exceeds `1e6`, and for a rounded `n` of at least `3` when `|x|` exceeds
 * `Number.MAX_VALUE / 2`, where `H_n(x)` is `±Infinity`; C++ leaves
 * `n >= 128` implementation-defined.
 *
 * A `NaN` `x` gives `1` for a rounded `n` of `0`, where C++ returns `NaN`.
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
  // H_n(x) TENDS TO (2x)^n AS |x| GROWS
  else if (Math.abs(x) === Infinity) return Math.pow(x, n);

  // H_(k+1) = 2x H_k - 2k H_(k-1)
  return _Recurrence(
    1,
    2 * x,
    n,
    (k: number, current: number, previous: number): number =>
      2 * (x * current - k * previous),
  );
}
