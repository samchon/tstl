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
 * Positive arguments sum the power series up to {@link ASYMPTOTIC_LIMIT} and
 * the asymptotic series beyond it. Negative arguments use `Ei(-t) = -E1(t)`,
 * with the power series of `E1` up to `t = 1` and its continued fraction
 * beyond.
 *
 * @param x Real argument.
 * @returns `Ei(x)`, with `-Infinity` at zero.
 *
 * @reference M. Abramowitz and I. A. Stegun, "Handbook of Mathematical
 * Functions", formulas 5.1.10, 5.1.11 and 5.1.22.
 */
export function expint(x: number): number {
  if (x === 0) return -Infinity;
  else if (x === Infinity) return Infinity;
  else if (x === -Infinity) return 0;
  else if (x < 0) return -_E1(-x);
  else if (x > ASYMPTOTIC_LIMIT) return _Ei_asymptotic(x);
  else return _Ei_series(x);
}

/** `Ei(x) = γ + ln x + Σ x^k / (k k!)`. */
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

/** `Ei(x) ~ (e^x / x) Σ k! / x^k`, cut where the terms stop mattering. */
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
  return ((half / x) * half) * sum;
}

/** `E1(t)` for `t > 0`. */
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

const EULER: number = 0.5772156649015329;
const EPSILON: number = 1e-16;
const TINY: number = 1e-300;

/** Above it, the asymptotic series reaches double precision. */
const ASYMPTOTIC_LIMIT: number = 50;
