//================================================================
/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
export namespace MathUtil {
  /**
   * Most steps an iterative evaluation takes. A recurrence that would need
   * more, over a larger degree or order, is out of reach and gives `NaN`.
   */
  export const MAX_ITERATIONS: number = 1_000_000;

  /**
   * Evaluate `sin(pi * x)` without the rounding of `pi * x`.
   *
   * The argument is reduced exactly to `[-1/2, 1/2]` first, so the result is
   * accurate even for large `x`, and exactly zero at the integers.
   *
   * @param x Real argument.
   * @returns `sin(pi * x)`.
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
   * Evaluate `cos(pi * x)` without the rounding of `pi * x`.
   *
   * @param x Real argument.
   * @returns `cos(pi * x)`, exactly zero at the half-integers.
   */
  export function cos_pi(x: number): number {
    return sin_pi(x + 0.5);
  }
}
