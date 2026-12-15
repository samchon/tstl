//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";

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

  else if (m > n) return 0;

  // P_m^m = (-1)^m (2m - 1)!! (1 - x²)^(m/2), WITH THE CONDON-SHORTLEY PHASE
  const root: number = Math.sqrt((1 - x) * (1 + x));
  let diagonal: number = 1;
  for (let i: number = 1; i <= m; ++i) diagonal *= -(2 * i - 1) * root;
  if (n === m) return diagonal;

  // (l - m) P_l^m = (2l - 1) x P_(l-1)^m - (l + m - 1) P_(l-2)^m
  // AT x = 0 THE x TERMS ARE ZERO EVEN WHEN P_m^m HAS OVERFLOWED
  let previous: number = diagonal;
  let current: number = x === 0 ? 0 : x * (2 * m + 1) * diagonal;
  for (let l: number = m + 2; l <= n; ++l)
    [previous, current] = [
      current,
      ((x === 0 ? 0 : (2 * l - 1) * x * current) - (l + m - 1) * previous) /
        (l - m),
    ];
  return current;
}
