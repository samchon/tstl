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
   * Smallest `x` at which `Γ(x)`, evaluated as `√(2π) t^(x - 1/2) e^-t A(x)`
   * with `t = x + 6.5` and `A` the Lanczos sum for `g = 7`, overflows to
   * `Infinity`.
   *
   * The results of the gamma functions at the negative integers follow this
   * evaluation, whose power overflows before `Γ(x)` does.
   */
  export const LANCZOS_OVERFLOW: number = 142.21514253470363;

  /**
   * Smallest `x` at which the evaluation of {@link LANCZOS_OVERFLOW} gives
   * `NaN`: `e^-t` underflows to `0` there and meets the infinite power.
   */
  export const LANCZOS_NAN: number = 738.6332191019412;

  /**
   * Argument from which `J`, `Y` and their spherical forms are `NaN`, and
   * `I_(1/2)` is `Infinity`.
   *
   * `J_n` for a non-integer `-142.21514253470363 < n < -100` is `±Infinity`
   * from it instead.
   */
  export const BESSEL_LIMIT: number = 1e15;

  /**
   * Order magnitude below which `Y`, `I` and `K` replace an evaluation that
   * fails near `x = 0`, where the value overflows, by a closed form in `J` or
   * `I`.
   *
   * It is `LANCZOS_NAN - 101`: the 101 terms of the power series of `J_v` at
   * an order `v` from it meet a gamma value of `NaN`, as `Γ(v + 101)` does
   * in the evaluation of {@link LANCZOS_OVERFLOW}.
   */
  export const BESSEL_ORDER_LIMIT: number = LANCZOS_NAN - 101;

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
