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
 * Evaluate the associated Legendre function `P_n^m(x)`.
 *
 * Fractional `n` and `m` are rounded down. The result is `NaN` when the
 * rounded `n` exceeds `1e6`, and otherwise `0` when `m > n`, unless `x` is
 * `NaN`; C++ leaves `n >= 128` implementation-defined.
 *
 * The result includes the Condon-Shortley phase `(-1)^m`, as the Ferrers
 * function of DLMF 14.6.1 does. C++17 [sf.cmath.assoc.legendre] defines
 * `P_n^m(x) = (1 - x²)^(m/2) d^m/dx^m P_n(x)` without it, so for odd `m` the
 * sign is the opposite of C++: `assoc_legendre(1, 1, 0.5)` is `-0.866...`,
 * where C++ gives `0.866...`.
 *
 * Where C++ reports a domain error, for `|x| > 1`, TSTL throws.
 *
 * C++ returns `NaN` for a `NaN` `x`. TSTL returns `1` for it when the rounded
 * `n` and `m` are both `0`. A `NaN` `n` or `m` gives `NaN`, but still throws
 * for `|x| > 1`.
 *
 * @param n Degree, nonnegative.
 * @param m Order, nonnegative.
 * @param x Argument in `[-1, 1]`.
 * @throws {@link InvalidArgument} when `n < 0`, `m < 0` or `|x| > 1`.
 * @see https://en.wikipedia.org/wiki/Associated_Legendre_polynomials
 * @see https://dlmf.nist.gov/14.6.E1
 * @see https://dlmf.nist.gov/14.10.E3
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
  // A NaN ORDER OR, ABOVE THE DEGREE, A NaN ARGUMENT FAILS BOTH TESTS
  else if (!(m <= n)) return m > n && Math.abs(x) <= 1 ? 0 : NaN;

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
