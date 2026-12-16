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
 * C++ returns `NaN` for a `NaN` `x`. TSTL returns `1` for a `NaN` `m` or `x`
 * when the rounded `n` is `0`, `(-x)^n` for a `NaN` `m` with an infinite `x`,
 * and `Infinity` for a `NaN` `x` with `m = Infinity` and `n >= 1`.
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
  // L_n^m(x) TENDS TO (-x)^n / n! AS |x| GROWS, AND TO m^n / n! AS m DOES
  else if (Math.abs(x) === Infinity) return Math.pow(-x, n);
  else if (m === Infinity) return Math.pow(m, n);

  // (k + 1) L_(k+1) = (2k + 1 + m - x) L_k - (k + m) L_(k-1)
  return _Recurrence(
    1,
    1 + m - x,
    n,
    (k: number, current: number, previous: number): number =>
      ((2 * k + 1 + m - x) * current - (k + m) * previous) / (k + 1),
  );
}
