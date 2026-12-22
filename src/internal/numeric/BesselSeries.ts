//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { tgamma } from "../../numeric/special_math/tgamma";
import { MathUtil } from "./MathUtil";
import { _Log_gamma } from "./_Log_gamma";
import { _Subnormal_loss } from "./_Subnormal_loss";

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
   * Take the limit at `x = 0` of `J_v(x)` or `I_v(x)` times a power of `x`.
   *
   * The leading term is `x^power / Γ(v+1)` times a positive constant, which
   * must make it `1` for the power `0`. A negative integer `v` reflects to
   * `|v|`, which leaves a positive power.
   *
   * @param power Power of `x` in the leading term, `v` for `J_v(x)` itself.
   * @param v Order.
   * @returns `0`, `1` or `±Infinity`, or `NaN` for a `NaN` or the order
   * `-Infinity`.
   * @see https://dlmf.nist.gov/10.7.E3
   */
  export function limit(power: number, v: number): number {
    if (power === 0) return 1;
    else if (power > 0 || (v < 0 && Number.isInteger(v))) return 0;
    else if (v > -1) return Infinity;
    // Γ(v+1) TAKES THE SIGN OF sin(π(v+1)) BELOW ZERO
    return -Math.sign(MathUtil.sin_pi(v)) * Infinity;
  }

  /**
   * Evaluate `factor` times `J_v(x)` or `I_v(x)` by the power series.
   *
   * Multiplies `(x/2)^v / Γ(v+1)` by {@link sum}. A negative order needs no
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
    return power(factor * sum(v, x, sign), v, x, v + 1, -1);
  }

  /**
   * Sum `Σ (±x²/4)^k / (k! (v+1)(v+2)...(v+k))`.
   *
   * Stops at a term below `EPSILON` times the sum, but for a negative order
   * only past the least `|v + k|`. Near a negative integer order that
   * denominator nearly vanishes, and its term outgrows the earlier ones by up
   * to `1 / |v + k|`.
   *
   * @param v Order, other than a negative integer.
   * @param x Argument, for which the terms fall in the end.
   * @param sign `-1` for `J` and `Y`, `1` for `I` and `K`.
   * @see https://dlmf.nist.gov/10.2.E2
   * @see https://dlmf.nist.gov/10.25.E2
   */
  export function sum(v: number, x: number, sign: -1 | 1): number {
    const square: number = (sign * x * x) / 4;
    let term: number = 1;
    let total: number = 1;
    // A NaN ORDER FAILS BOTH COMPARISONS AND ENDS THE LOOP. A TERM THAT
    // UNDERFLOWS ENDS IT TOO, WELL BEFORE THE POLE OF A LARGE ORDER
    for (
      let k: number = 1;
      term !== 0 &&
      (k - 1 < -v || Math.abs(term) >= EPSILON * Math.abs(total));
      ++k
    ) {
      term *= square / (k * (v + k));
      total += term;
    }
    return total;
  }

  /**
   * Evaluate `factor (x/2)^v Γ(a)^s` without a spurious overflow or underflow.
   *
   * Tries the product in several orders, with `(x/2)^v` whole or as the
   * square of `(x/2)^(v/2)`, and takes the one whose subnormal intermediate
   * values lose the least precision. Within one unit in the last place of the
   * least, it prefers the earliest order, which starts with `(x/2)^v Γ(a)^s`
   * and multiplies by `factor` last. Where every order overflows, underflows
   * or loses more than the logarithms would, the result comes from
   * `ln|Γ(a)|` instead, which costs about `|ln result|` units in the last
   * place.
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
    const gamma: number = tgamma(a);
    // x / 2 ROUNDS AT A SUBNORMAL x WHOSE LAST BIT IS SET
    const half: number = MathUtil.pow_half(x, v);
    const root: number = MathUtil.pow_half(x, v / 2);

    // EACH ORDER WITH ITS INTERMEDIATE VALUES. A SQUARE ROOT ROUNDS TWICE, SO
    // THE ORDERS THAT TAKE IT COST ONE MORE UNIT IN THE LAST PLACE
    const quotient: number = _Scale(half, gamma, s);
    const partial: number = factor * half;
    const scaled: number = _Scale(factor, gamma, s);
    const lifted: number = scaled * root;
    const first: number = factor * root;
    const middle: number = _Scale(first, gamma, s);
    const second: number = first * root;
    const candidates: [number, number][] = [
      _Candidate(quotient * factor, [half, gamma, quotient]),
      _Candidate(_Scale(partial, gamma, s), [half, gamma, partial]),
      _Candidate(scaled * half, [half, gamma, scaled]),
      _Candidate(lifted * root, [root, root, gamma, scaled, lifted], ULP),
      _Candidate(middle * root, [root, root, gamma, first, middle], ULP),
      _Candidate(
        _Scale(second, gamma, s),
        [root, root, gamma, first, second],
        ULP,
      ),
    ];
    const least: number = Math.min(...candidates.map(([, loss]) => loss));
    // THE LOGARITHMS LOSE ABOUT THEIR MAGNITUDE IN UNITS IN THE LAST PLACE
    const logarithmic: number =
      ULP *
      (Math.abs(Math.log(Math.abs(factor))) +
        Math.abs(v * (Math.log(x) - Math.LN2)) +
        Math.abs(Math.log(Math.abs(gamma))));
    if (least < Infinity && least <= logarithmic)
      for (const [value, loss] of candidates)
        if (loss <= least + ULP) return value;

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
 * Multiply or divide a value by `Γ(a)`.
 *
 * @param value Value.
 * @param gamma `Γ(a)`.
 * @param s `1` to multiply, `-1` to divide.
 */
function _Scale(value: number, gamma: number, s: -1 | 1): number {
  return s === 1 ? value * gamma : value / gamma;
}

/**
 * Pair the value of an evaluation order with the precision it loses.
 *
 * @param value Value of the order.
 * @param values Its intermediate values, one entry per use.
 * @param extra Loss of its other rounding steps.
 * @returns `[value, loss]`, the loss `Infinity` where a value is zero,
 * infinite or `NaN`.
 */
function _Candidate(
  value: number,
  values: number[],
  extra: number = 0,
): [number, number] {
  return [value, _Subnormal_loss(value, values) + extra];
}

/**
 * Relative size of the term at which the series stops.
 */
const EPSILON: number = 1e-17;

/**
 * Relative size of a unit in the last place.
 */
const ULP: number = MathUtil.ULP;
