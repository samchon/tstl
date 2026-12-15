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
 * Evaluate the associated Laguerre polynomial of degree `n` and order `m` at
 * `x`.
 *
 * @param n Nonnegative degree. Fractional values are rounded down.
 * @param m Nonnegative order. Fractional values are rounded down.
 * @param x Real argument at which to evaluate the polynomial.
 * @throws {@link InvalidArgument} when `n < 0` or `m < 0`.
 *
 * @reference https://en.wikipedia.org/wiki/Laguerre_polynomials#Generalized_Laguerre_polynomials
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
