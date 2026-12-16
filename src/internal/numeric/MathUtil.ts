//================================================================
/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
/**
 * Numeric helpers shared by the special functions.
 */
export namespace MathUtil {
  /**
   * Most steps an iterative evaluation takes.
   *
   * A function whose recurrence would need more steps, for a larger degree or
   * order, returns `NaN`. A series or continued fraction stops after this many
   * terms.
   */
  export const MAX_ITERATIONS: number = 1_000_000;

  /**
   * Largest `i` whose factorial `i!` is finite in double precision, Boost's
   * `max_factorial<double>`.
   */
  export const MAX_FACTORIAL: number = 170;

  /**
   * Least positive normal double, `2^-1022`.
   */
  export const MIN_NORMAL: number = Number.MIN_VALUE * 2 ** 52;

  /**
   * Relative size of a unit in the last place, `2^-53`.
   */
  export const ULP: number = Number.EPSILON / 2;

  /**
   * Evaluate `ln(x / 2)` without rounding `x / 2`.
   *
   * Below `2^-1021` the halving rounds at an odd multiple of the least
   * subnormal and vanishes at the least one. There the result is
   * `ln(x) - ln(2)`.
   *
   * @param x Argument, positive.
   */
  export function log_half(x: number): number {
    const half: number = x / 2;
    return half * 2 === x ? Math.log(half) : Math.log(x) - Math.LN2;
  }

  /**
   * Evaluate `(x / 2)^v` without rounding `x / 2`.
   *
   * Where the halving rounds, as {@link log_half} describes, the result is
   * `x^v 2^-v`, which neither overflows nor underflows before `(x/2)^v` does
   * for `x` below `1`.
   *
   * @param x Argument, positive.
   * @param v Exponent.
   */
  export function pow_half(x: number, v: number): number {
    const half: number = x / 2;
    return half * 2 === x
      ? Math.pow(half, v)
      : Math.pow(x, v) * Math.pow(2, -v);
  }

  /**
   * Evaluate `sin(πx)` without rounding `πx`.
   *
   * The argument is first reduced exactly to `[-1/2, 1/2]`, so the result is
   * accurate for any finite `x`, and exactly zero at the integers.
   *
   * @param x Argument.
   * @returns `sin(πx)`, `NaN` for an infinite `x`.
   */
  export function sin_pi(x: number): number {
    // x % 2 IS EXACT, AND SO IS SUBTRACTING THE NEAREST EVEN INTEGER FROM
    // IT; FOLD ONTO [-1, 1], THEN ONTO [-1/2, 1/2]
    const remainder: number = x % 2;
    const y: number = remainder - 2 * Math.round(remainder / 2);

    if (y === 0 || Math.abs(y) === 1) return 0;
    else if (y > 0.5) return Math.sin(Math.PI * (1 - y));
    else if (y < -0.5) return Math.sin(Math.PI * (-1 - y));
    else return Math.sin(Math.PI * y);
  }

  /**
   * Evaluate `cos(πx)` without rounding `πx`.
   *
   * Computed as `sin_pi(x + 1/2)`. Rounding `x + 1/2` adds to the result an
   * absolute error of up to `π/2` units in the last place of `x + 1/2`, so the
   * relative error grows near the half-integers: `cos_pi(1/2 - 2^-54)` is `0`,
   * where `cos(πx)` is `1.74e-16`.
   *
   * @param x Argument.
   * @returns `cos(πx)`, exactly zero at the half-integers, `NaN` for an
   * infinite `x`.
   */
  export function cos_pi(x: number): number {
    return sin_pi(x + 0.5);
  }
}
