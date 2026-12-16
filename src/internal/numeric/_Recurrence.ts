//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================

/**
 * Carry a linear three-term recurrence from `t_0` and `t_1` to `t_n`.
 *
 * A term out of range scales every term down by a power of two, which is exact
 * and keeps their ratios because the recurrence is linear, and the result is
 * scaled back at the end. A result beyond the range of a double therefore
 * comes out as `Infinity` of its true sign, never `NaN` from `∞ - ∞`. This
 * needs finite starting terms and coefficients: an infinite one scales the
 * terms to zero or meets `∞ - ∞`, so the result can be `0` or `NaN`.
 *
 * @param first Term `t_0`.
 * @param second Term `t_1`.
 * @param n Index of the term to return.
 * @param next Term `t_(k+1)` from `k`, `t_k` and `t_(k-1)`.
 * @returns Term `t_n`.
 */
export function _Recurrence(
  first: number,
  second: number,
  n: number,
  next: (k: number, current: number, previous: number) => number,
): number {
  let previous: number = first;
  let current: number = second;
  let exponent: number = 0;
  for (let k: number = 1; k <= n; ++k) {
    let following: number = next(k, current, previous);
    // EACH ROUND SHRINKS THE TERMS UNTIL THEY UNDERFLOW TO ZERO, SO A
    // NON-FINITE COEFFICIENT ENDS THE LOOP TOO
    while (
      !Number.isFinite(following) &&
      Number.isFinite(current) &&
      Number.isFinite(previous) &&
      (current !== 0 || previous !== 0)
    ) {
      current *= DOWN;
      previous *= DOWN;
      ++exponent;
      following = next(k, current, previous);
    }
    previous = current;
    current = following;
  }
  for (let i: number = 0; i < exponent; ++i) previous *= UP;
  return previous;
}

/**
 * Factor restoring each scaling of the terms at the end.
 */
const UP: number = 2 ** 600;
/**
 * Factor scaling the terms down when the next term is not finite.
 */
const DOWN: number = 2 ** -600;
