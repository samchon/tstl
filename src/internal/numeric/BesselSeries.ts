//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { tgamma } from "../../numeric/special_math/tgamma";
import { _Log_gamma } from "./_Log_gamma";
import { _Normal } from "./_Normal";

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
   * Evaluate `factor` times `J_v(x)` or `I_v(x)` by the power series.
   *
   * Sums `(x/2)^v / Γ(v+1) Σ (∓x²/4)^k / (k! (v+1)(v+2)...(v+k))` until a
   * term falls below `EPSILON` times the sum. A negative order needs no
   * reflection, so the series also gives `J_v` and `I_v` where `Y_|v|` or
   * `K_|v|` overflows.
   *
   * @param v Order, other than a negative integer.
   * @param x Argument in `(0, LIMIT)`.
   * @param sign `-1` for `J`, `1` for `I`.
   * @param factor Factor of the result, which the result keeps even where
   * `J_v(x)` or `I_v(x)` alone overflows or underflows.
   * @see https://dlmf.nist.gov/10.2.E2
   * @see https://dlmf.nist.gov/10.25.E2
   */
  export function evaluate(
    v: number,
    x: number,
    sign: -1 | 1,
    factor: number = 1,
  ): number {
    const square: number = (sign * x * x) / 4;
    let term: number = 1;
    let sum: number = 1;
    // A NaN ORDER FAILS THE COMPARISON AND ENDS THE LOOP
    for (let k: number = 1; Math.abs(term) >= EPSILON * Math.abs(sum); ++k) {
      term *= square / (k * (v + k));
      sum += term;
    }
    if (factor === 1) {
      // (x/2)^v / Γ(v+1) TIMES THE SUM, IN THIS ORDER, WHERE BOTH ARE NORMAL
      const half: number = Math.pow(x / 2, v);
      const gamma: number = tgamma(v + 1);
      const plain: number = (half / gamma) * sum;
      if (
        _Normal(half) &&
        _Normal(gamma) &&
        plain !== 0 &&
        Number.isFinite(plain)
      )
        return plain;
    }
    return power(factor * sum, v, x, v + 1, -1);
  }

  /**
   * Evaluate `factor (x/2)^v Γ(a)^s` without a spurious overflow or underflow.
   *
   * Where `(x/2)^v` leaves the normal range, it is taken as the square of
   * `(x/2)^(v/2)`, one factor at a time. Where that leaves it too, or `Γ(a)`
   * or a partial product does, the result comes from `ln|Γ(a)|` instead,
   * which costs about `|ln result|` units in the last place.
   *
   * @param factor Factor, nonzero.
   * @param v Exponent.
   * @param x Argument, positive.
   * @param a Argument of `Γ`, other than a nonpositive integer.
   * @param s `1` to multiply by `Γ(a)`, `-1` to divide by it.
   */
  export function power(
    factor: number,
    v: number,
    x: number,
    a: number,
    s: -1 | 1,
  ): number {
    const half: number = Math.pow(x / 2, v);
    const gamma: number = tgamma(a);
    const partial: number = factor * half;
    const direct: number = s === 1 ? partial * gamma : partial / gamma;
    // A SUBNORMAL direct ROUNDS ONLY IN ITS LAST STEP, THE BEST AVAILABLE
    if (_Normal(half) && _Normal(gamma) && _Normal(partial) && direct !== 0)
      return direct;

    // (x/2)^v ALONE MAY LEAVE THE RANGE WHERE factor (x/2)^v DOES NOT: TAKE
    // IT AS TWO SQUARE ROOTS, ONE MULTIPLIED AT A TIME
    const root: number = Math.pow(x / 2, v / 2);
    const first: number = factor * root;
    const second: number = first * root;
    const split: number = s === 1 ? second * gamma : second / gamma;
    if (
      _Normal(root) &&
      _Normal(gamma) &&
      _Normal(first) &&
      _Normal(second) &&
      _Normal(split)
    )
      return split;

    // x / 2 UNDERFLOWS AT x = 5e-324: TAKE ln(x) - ln(2)
    const [log, sign]: [number, number] = _Log_gamma(a);
    return (
      Math.sign(factor) *
      sign *
      Math.exp(
        Math.log(Math.abs(factor)) + v * (Math.log(x) - Math.LN2) + s * log,
      )
    );
  }
}

/**
 * Relative size of the term at which the series stops.
 */
const EPSILON: number = 1e-17;
