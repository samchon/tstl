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
 * Fractional `n` is rounded down. An infinite `x` gives the limit, `1` for
 * `n = 0` and `±Infinity` for any other finite `n`, and `NaN` for an infinite
 * `n`. For a finite `x` the result is `NaN` when the rounded `n` exceeds `1e6`;
 * C++ leaves `n >= 128` implementation-defined.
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

  // H_n(x) TENDS TO (2x)^n AS |x| GROWS, FOR EVERY FINITE n, AND OVERFLOWS
  // WITH H_1(x) = 2x
  const second: number = 2 * x;
  if (Math.abs(second) === Infinity)
    return n < Infinity ? Math.pow(second, n) : NaN;
  // THE RECURRENCE TAKES n STEPS: A NaN DEGREE, OR ONE THAT NEEDS MORE THAN
  // MAX_ITERATIONS STEPS, THE INFINITE ONE INCLUDED, IS OUT OF REACH, AND A
  // NaN x FALLS OUTSIDE ITS DOMAIN
  else if (!(n <= MathUtil.MAX_ITERATIONS && Math.abs(x) < Infinity))
    return NaN;

  // H_(k+1) = 2x H_k - 2k H_(k-1)
  return _Recurrence(
    1,
    second,
    n,
    (k: number, current: number, previous: number): number =>
      2 * (x * current - k * previous),
  );
}
