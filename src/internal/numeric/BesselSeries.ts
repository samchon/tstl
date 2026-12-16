//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { MathUtil } from "./MathUtil";
import { _Gamma } from "./_Gamma";

/**
 * Power series of the Bessel functions `J` and `I` at small arguments.
 */
export namespace BesselSeries {
  /**
   * Argument below which the series replaces the continued fractions.
   *
   * Below it each term is under a quarter of the one before, so the sum keeps
   * full precision where the Wronskian of the continued fractions cancels.
   */
  export const LIMIT: number = 1;

  /**
   * Evaluate `J_v(x)` or `I_v(x)` by its power series.
   *
   * Sums `(x/2)^v / Γ(v+1) Σ (∓x²/4)^k / (k! (v+1)(v+2)...(v+k))` until a
   * term falls below `EPSILON` times the sum.
   *
   * @param v Order, nonnegative.
   * @param x Argument in `(0, LIMIT)`.
   * @param sign `-1` for `J`, `1` for `I`.
   * @see https://dlmf.nist.gov/10.2.E2
   * @see https://dlmf.nist.gov/10.25.E2
   */
  export function evaluate(v: number, x: number, sign: -1 | 1): number {
    const square: number = (sign * x * x) / 4;
    let term: number = 1;
    let sum: number = 1;
    // A NaN ORDER FAILS THE COMPARISON AND ENDS THE LOOP
    for (let k: number = 1; Math.abs(term) >= EPSILON * Math.abs(sum); ++k) {
      term *= square / (k * (v + k));
      sum += term;
    }
    return (Math.pow(x / 2, v) / _Gamma(v + 1)) * sum;
  }

  /**
   * Test whether the former 101-term power series of `J_v(x)` or `I_v(x)`
   * stays finite.
   *
   * That series summed `(x/2)^(2k + |v|) / (k! Γ(k + |v| + 1))` for
   * `k = 0 .. 100`. Its gamma values are `NaN` from
   * {@link MathUtil.BESSEL_ORDER_LIMIT}, and its last power overflows where
   * `(x/2)^(|v| + 200)` does.
   *
   * @param v Order.
   * @param x Argument, positive.
   */
  export function finite(v: number, x: number): boolean {
    const order: number = Math.abs(v);
    return (
      order < MathUtil.BESSEL_ORDER_LIMIT &&
      Math.pow(x / 2, order + 200) < Infinity
    );
  }

  /**
   * Evaluate `I_(1/2)(x)` by the former `sqrt(2 / (πx)) sinh(x)`.
   *
   * Its factor overflows below about `x = 3.5e-309`, so the result there is
   * `Infinity`.
   *
   * @param x Argument, positive.
   */
  export function half(x: number): number {
    return Math.sqrt(2 / (Math.PI * x)) * Math.sinh(x);
  }

  /**
   * Sum the first two terms of the series of `J_v(x)` or `I_v(x)`.
   *
   * At a negative non-integer order the terms grow without bound as `x`
   * falls, and each is about `x² / 4` times the one before, so at a tiny `x`
   * the two carry the full precision. Where the first overflows, the sum is
   * the `Infinity` of its sign, or `NaN` where the second overflows too with
   * the opposite sign, as it does for `I_v` with `v < -2`.
   *
   * @param v Order, negative and not an integer.
   * @param x Argument, positive.
   * @param sign `-1` for `J`, `1` for `I`.
   */
  export function leading(v: number, x: number, sign: -1 | 1): number {
    const half: number = x / 2;
    return (
      Math.pow(half, v) / _Gamma(v + 1) +
      (sign * Math.pow(half, v + 2)) / _Gamma(v + 2)
    );
  }
}

/**
 * Relative size of the term at which the series stops.
 */
const EPSILON: number = 1e-17;
