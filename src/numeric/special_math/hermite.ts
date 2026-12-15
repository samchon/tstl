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
 * Evaluate the physicists’ Hermite polynomial of degree `n` at `x`.
 *
 * @param n Nonnegative degree. Fractional values are rounded down.
 * @param x Real argument at which to evaluate the polynomial.
 * @throws {@link InvalidArgument} when `n < 0`.
 *
 * @reference https://en.wikipedia.org/wiki/Hermite_polynomials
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
