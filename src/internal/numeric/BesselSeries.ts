//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { tgamma } from "../../numeric/special_math/tgamma";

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
    return (Math.pow(x / 2, v) / tgamma(v + 1)) * sum;
  }
}

/**
 * Relative size of the term at which the series stops.
 */
const EPSILON: number = 1e-17;
