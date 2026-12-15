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
 * Evaluate the associated Legendre function of degree `n` and order `m` at `x`.
 *
 * @param n Nonnegative degree. Fractional values are rounded down.
 * @param m Nonnegative order. Fractional values are rounded down.
 * @param x Evaluation point in `[-1, 1]`.
 * @throws {@link InvalidArgument} when `n < 0`, `m < 0`, or `|x| > 1`.
 *
 * @reference https://en.wikipedia.org/wiki/Associated_Legendre_polynomials
 */
export function assoc_legendre(n: number, m: number, x: number): number {
  // VALIDATE PARAMETERS
  if ((n = Math.floor(n)) < 0 || (m = Math.floor(m)) < 0)
    throw new InvalidArgument(
      `Error on std.assoc_legendre(): both n and m must be unsigned integer -> (n = ${n}, m = ${m}).`,
    );
  else if (Math.abs(x) > 1)
    throw new InvalidArgument(
      `Error on std.assoc_legendre(): must be |x| <= 1 -> (x = ${x}).`,
    );

  // THE RECURRENCE TAKES n STEPS: A NaN DEGREE, OR ONE THAT NEEDS MORE THAN
  // MAX_ITERATIONS STEPS, THE INFINITE ONE INCLUDED, IS OUT OF REACH
  else if (!(n <= MathUtil.MAX_ITERATIONS)) return NaN;
  else if (m > n) return 0;

  // THE TERMS RUN UP THE DIAGONAL P_k^k TO k = m, WITH THE CONDON-SHORTLEY
  // PHASE, THEN ALONG P_k^m TO k = n
  const root: number = Math.sqrt((1 - x) * (1 + x));
  function next(k: number, current: number, previous: number): number {
    // P_(k+1)^(k+1) = -(2k + 1) √(1 - x²) P_k^k
    if (k < m) return -(2 * k + 1) * root * current;
    // P_(m+1)^m = (2m + 1) x P_m^m
    else if (k === m) return (2 * m + 1) * x * current;
    // (k + 1 - m) P_(k+1)^m = (2k + 1) x P_k^m - (k + m) P_(k-1)^m
    else return ((2 * k + 1) * x * current - (k + m) * previous) / (k + 1 - m);
  }
  return _Recurrence(1, next(0, 1, 0), n, next);
}
