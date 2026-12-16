//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { MathUtil } from "../../internal/numeric/MathUtil";
import { lgamma } from "./lgamma";
import { tgamma } from "./tgamma";

/**
 * Evaluate the Riemann zeta function `ζ(arg)`.
 *
 * Nonnegative arguments use Borwein's accelerated alternating series.
 * Negative ones use the functional equation, which also gives exact zeros at
 * the negative even integers.
 *
 * @param arg Argument.
 * @returns `ζ(arg)`: `Infinity` at `1`, `-Infinity` for `-2^-53 <= arg < 0`,
 * where `1 - arg` rounds to `1`, `-0` for `0 < arg < 4.821637332766436e-18`,
 * and `NaN` at `±Infinity` and for `arg <= -1000`.
 * @see P. Borwein, "An efficient algorithm for the Riemann zeta function",
 * Canadian Mathematical Society Conference Proceedings 27 (2000), pp. 29-34.
 * @see https://dlmf.nist.gov/25.4.E2
 */
export function riemann_zeta(arg: number): number {
  if (arg === 1) return Infinity;
  else if (arg === Infinity) return NaN;
  else if (arg < 0) {
    // ζ(1 - arg) MEETS THE POLE AT 1
    if (1 - arg === 1) return -Infinity;
    else if (arg <= NAN_LIMIT) return NaN;
    return _Negative(arg);
  } else if (arg > 0 && arg < ZERO_LIMIT) return -0;
  else return _Borwein(arg);
}

/**
 * Evaluate `ζ(s)` for `s >= 0` by Borwein's algorithm 2.
 *
 * Sums the alternating series for `(1 - 2^(1-s)) ζ(s)` over `n = 30` terms,
 * whose error falls, for `s >= 1/2`, below `3 / (3 + √8)^n`, then divides
 * by `1 - 2^(1-s)`.
 *
 * @param s Argument, nonnegative.
 * @see P. Borwein, "An efficient algorithm for the Riemann zeta function",
 * Canadian Mathematical Society Conference Proceedings 27 (2000), pp. 29-34.
 */
function _Borwein(s: number): number {
  const n: number = D.length - 1;
  let sum: number = 0;
  for (let k: number = 0; k < n; ++k) {
    const term: number = (D[k] - D[n]) / Math.pow(k + 1, s);
    sum += k % 2 === 0 ? term : -term;
  }
  // 1 - 2^(1-s), WITHOUT THE CANCELLATION NEAR s = 1
  const factor: number = -Math.expm1((1 - s) * Math.LN2);
  return -sum / (D[n] * factor);
}

/**
 * Evaluate `ζ(s)` for `s < 0` by the functional equation.
 *
 * Computes `2^s π^(s-1) sin(πs/2) Γ(1-s) ζ(1-s)`, through logarithms once
 * `1 - s` reaches `GAMMA_LIMIT`, below the point where `Γ(1-s)` overflows.
 *
 * @param s Argument, negative.
 * @see https://eel.is/c++draft/sf.cmath.riemann.zeta
 */
function _Negative(s: number): number {
  if (s % 2 === 0) return 0;

  const sin: number = MathUtil.sin_pi(s / 2);
  const t: number = 1 - s;
  if (t < GAMMA_LIMIT)
    return (
      Math.pow(2, s) * Math.pow(Math.PI, s - 1) * sin * tgamma(t) * _Borwein(t)
    );
  return (
    Math.sign(sin) *
    Math.exp(
      s * Math.LN2 +
        (s - 1) * Math.log(Math.PI) +
        Math.log(Math.abs(sin)) +
        lgamma(t) +
        Math.log(_Borwein(t)),
    )
  );
}

/**
 * Compute the coefficients of Borwein's algorithm 2.
 *
 * @param n Number of terms.
 * @returns `d_k = n Σ_{i=0..k} (n+i-1)! 4^i / ((n-i)! (2i)!)` for `k = 0..n`.
 */
function _Borwein_coefficients(n: number): number[] {
  const output: number[] = [];
  let term: number = 1 / n;
  let accumulated: number = term;
  output.push(n * accumulated);
  for (let i: number = 1; i <= n; ++i) {
    term *= (4 * (n + i - 1) * (n - i + 1)) / ((2 * i - 1) * (2 * i));
    accumulated += term;
    output.push(n * accumulated);
  }
  return output;
}

/**
 * Coefficients of Borwein's series for 30 terms.
 *
 * The error bound `3 / (3 + √8)^30` is below `1e-22`.
 */
const D: number[] = _Borwein_coefficients(30);

/**
 * Argument of `Γ` from which the functional equation uses logarithms.
 *
 * It lies below the point where `Γ` overflows.
 */
const GAMMA_LIMIT: number = 170;

/**
 * Positive argument below which the result is `-0`.
 */
const ZERO_LIMIT: number = 4.821637332766436e-18;

/**
 * Argument at and below which the result is `NaN`.
 */
const NAN_LIMIT: number = -1000;
