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
 * Fractional `n` and `m` are rounded down. An infinite `x` or `m` gives the
 * limit, `1` for `n = 0` and `±Infinity` for any other finite `n`, except
 * `NaN` for `x = m = Infinity` and `n >= 1`; an infinite `n` gives `NaN`
 * there. Otherwise the result is `NaN` when the rounded `n` exceeds `1e6`;
 * C++ leaves `n >= 128` and `m >= 128` implementation-defined.
 *
 * Every `x` is accepted, where C++ reports a domain error for `x < 0`.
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

  // A NaN ARGUMENT FALLS OUTSIDE EVERY DOMAIN BELOW
  if (!(n >= 0 && m >= 0 && Math.abs(x) <= Infinity)) return NaN;
  else if (n === 0) return 1;
  else if (Math.abs(x) === Infinity || m === Infinity)
    // L_n^m(x) TENDS TO (-x)^n / n! AS |x| GROWS, AND TO m^n / n! AS m DOES;
    // AT x = m = Infinity THE TWO CANCEL, AND AN INFINITE n HAS NO LIMIT
    return n === Infinity || (x === Infinity && m === Infinity)
      ? NaN
      : Math.pow(Math.abs(x) === Infinity ? -x : m, n);
  // THE RECURRENCE TAKES n STEPS: AN n THAT NEEDS MORE THAN MAX_ITERATIONS
  // OF THEM, THE INFINITE ONE INCLUDED, IS OUT OF REACH
  else if (n > MathUtil.MAX_ITERATIONS) return NaN;

  // m - x OVERFLOWS ONLY FOR x < 0, WHERE EVERY TERM OF L_n^m(x) IS POSITIVE
  const second: number = 1 + m - x;
  if (second === Infinity) return Infinity;

  // (k + 1) L_(k+1) = (2k + 1 + m - x) L_k - (k + m) L_(k-1)
  return _Recurrence(
    1,
    second,
    n,
    (k: number, current: number, previous: number): number =>
      ((2 * k + 1 + m - x) * current - (k + m) * previous) / (k + 1),
  );
}
