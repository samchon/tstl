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
 * The recurrence rescales its terms, so a finite `x` and `m` give every
 * finite result, and `±Infinity` of the true sign where `L_n^m(x)` overflows,
 * as for `assoc_laguerre(4, 0, 1e200)`. An infinite `x` gives `NaN` for
 * `n >= 3`, and `m = Infinity` gives `NaN` for `n >= 2`, where `L_n^m(x)`
 * tends to `±Infinity`. A `NaN` `m` or `x` gives `1` for a rounded `n` of
 * `0`, where C++ returns `NaN` for a `NaN` `x`.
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

  // (k + 1) L_(k+1) = (2k + 1 + m - x) L_k - (k + m) L_(k-1), WHICH AN
  // INFINITE x OR m CARRIES TO ∞ - ∞
  return _Recurrence(
    1,
    1 + m - x,
    n,
    (k: number, current: number, previous: number): number =>
      ((2 * k + 1 + m - x) * current - (k + m) * previous) / (k + 1),
  );
}
