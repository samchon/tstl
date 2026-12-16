//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { MathUtil } from "../../internal/numeric/MathUtil";

/**
 * Evaluate the real exponential integral `Ei(x)`.
 *
 * Positive arguments sum the power series up to `x = 50` and the asymptotic
 * series beyond it. Negative arguments use `Ei(-t) = -E1(t)`, with the power
 * series of `E1` up to `t = 1` and its continued fraction beyond.
 *
 * @param x Argument.
 * @returns `Ei(x)`: `-Infinity` for `-3.123222048739076e-309 < x <= 0`, and
 * `NaN` for `x <= -2.0092813275152206e282`, `-Infinity` included.
 * @see M. Abramowitz and I. A. Stegun, "Handbook of Mathematical Functions",
 * formulas 5.1.10, 5.1.11 and 5.1.22.
 * @see https://dlmf.nist.gov/6.12.E2
 */
export function expint(x: number): number {
  if (x === 0) return -Infinity;
  else if (x === Infinity) return Infinity;
  else if (x <= NAN_LIMIT) return NaN;
  else if (x < 0) return x > POLE_LIMIT ? -Infinity : -_E1(-x);
  else if (x > ASYMPTOTIC_LIMIT) return _Ei_asymptotic(x);
  else return _Ei_series(x);
}

/**
 * Evaluate `Ei(x)` by its power series `γ + ln x + Σ x^k / (k k!)`.
 *
 * @param x Argument, positive.
 */
function _Ei_series(x: number): number {
  let term: number = 1;
  let sum: number = 0;
  for (let k: number = 1; k < MathUtil.MAX_ITERATIONS; ++k) {
    term *= x / k;
    sum += term / k;
    if (term / k < EPSILON * sum) break;
  }
  return EULER + Math.log(x) + sum;
}

/**
 * Evaluate `Ei(x)` by its asymptotic series `(e^x / x) Σ k! / x^k`.
 *
 * The sum stops before the first term below `EPSILON` times the sum.
 *
 * @param x Argument above `ASYMPTOTIC_LIMIT`.
 */
function _Ei_asymptotic(x: number): number {
  let term: number = 1;
  let sum: number = 1;
  for (let k: number = 1; k < MathUtil.MAX_ITERATIONS; ++k) {
    term *= k / x;
    if (term < EPSILON * sum) break;
    sum += term;
  }
  // HALVE THE EXPONENTIAL, SO THE RESULT OVERFLOWS ONLY WHEN IT MUST
  const half: number = Math.exp(x / 2);
  return (half / x) * half * sum;
}

/**
 * Evaluate the exponential integral `E1(t)`.
 *
 * Sums the power series up to `t = 1`, and evaluates the continued fraction
 * by Lentz's method beyond.
 *
 * @param t Argument, positive.
 */
function _E1(t: number): number {
  if (t <= 1) {
    // E1(t) = -γ - ln t - Σ (-t)^k / (k k!)
    let factor: number = 1;
    let sum: number = -EULER - Math.log(t);
    for (let k: number = 1; k < MathUtil.MAX_ITERATIONS; ++k) {
      factor *= -t / k;
      const delta: number = -factor / k;
      sum += delta;
      if (Math.abs(delta) < Math.abs(sum) * EPSILON) break;
    }
    return sum;
  }

  // CONTINUED FRACTION, BY LENTZ'S METHOD
  let b: number = t + 1;
  let c: number = 1 / TINY;
  let d: number = 1 / b;
  let h: number = d;
  for (let i: number = 1; i < MathUtil.MAX_ITERATIONS; ++i) {
    const a: number = -i * i;
    b += 2;
    d = 1 / (a * d + b);
    c = b + a / c;
    const delta: number = c * d;
    h *= delta;
    if (Math.abs(delta - 1) < EPSILON) break;
  }
  return h * Math.exp(-t);
}

/**
 * Euler-Mascheroni constant `γ`.
 */
const EULER: number = 0.5772156649015329;
/**
 * Relative change below which a series or continued fraction stops.
 */
const EPSILON: number = 1e-16;
/**
 * Stand-in for zero that starts Lentz's method.
 */
const TINY: number = 1e-300;

/**
 * Argument above which the asymptotic series reaches double precision.
 */
const ASYMPTOTIC_LIMIT: number = 50;

/**
 * Argument at and below which the result is `NaN`.
 */
const NAN_LIMIT: number = -2.0092813275152206e282;

/**
 * Negative argument above which the result is `-Infinity`.
 */
const POLE_LIMIT: number = -3.123222048739076e-309;
