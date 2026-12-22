//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { MathUtil } from "../../internal/numeric/MathUtil";
import { tgamma } from "./tgamma";

/**
 * Evaluate the Riemann zeta function `ζ(arg)`.
 *
 * Arguments above `-0.1` use Borwein's accelerated alternating series. Lower
 * ones use the functional equation, which also gives exact zeros at the
 * negative even integers.
 *
 * @param arg Argument.
 * @returns `ζ(arg)`: `Infinity` at `1`, `1` at `Infinity` and `NaN` at
 * `-Infinity`.
 * @see P. Borwein, "An efficient algorithm for the Riemann zeta function",
 * Canadian Mathematical Society Conference Proceedings 27 (2000), pp. 29-34.
 * @see https://dlmf.nist.gov/25.4.E2
 */
export function riemann_zeta(arg: number): number {
  if (arg === 1) return Infinity;
  else if (arg === Infinity) return 1;
  else if (arg <= NEGATIVE_LIMIT) return _Negative(arg);
  else return _Borwein(arg);
}

/**
 * Evaluate `ζ(s)` for `s > NEGATIVE_LIMIT` by Borwein's algorithm 2.
 *
 * Sums the alternating series for `(1 - 2^(1-s)) ζ(s)` over `n = 30` terms,
 * whose error falls, for `s >= 1/2`, below `3 / (3 + √8)^n`, then divides
 * by `1 - 2^(1-s)`.
 *
 * @param s Argument, above `NEGATIVE_LIMIT`.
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
 * Evaluate `ζ(s)` for `s <= NEGATIVE_LIMIT` by the functional equation.
 *
 * Computes `2 (2π)^(s-1) sin(πs/2) Γ(1-s) ζ(1-s)`. Once `1 - s` reaches
 * `GAMMA_LIMIT`, it takes `Γ(1-s)` by `Γ(x) = (x - 1) Γ(x - 1)` from an
 * argument below, dividing each factor by `2π`, so nothing overflows before the
 * result does.
 *
 * @param s Argument, at most `NEGATIVE_LIMIT`.
 * @see https://eel.is/c++draft/sf.cmath.riemann.zeta
 */
function _Negative(s: number): number {
  if (s % 2 === 0) return 0;

  const t: number = 1 - s;
  let output: number = 2 * MathUtil.sin_pi(s / 2) * _Borwein(t);
  if (t >= OVERFLOW_LIMIT) return output * Infinity;

  // (2π)^-t, FOR THE π THAT Math.PI ROUNDS
  output *= 1 - (t * PI_ERROR) / Math.PI;

  let x: number = t;
  for (; x >= GAMMA_LIMIT; --x) output *= (x - 1) / (2 * Math.PI);
  return output * (Math.pow(2 * Math.PI, -x) * tgamma(x));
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
 * Argument of `Γ` from which the functional equation steps down.
 *
 * It lies below the point where `Γ` overflows.
 */
const GAMMA_LIMIT: number = 170;

/**
 * Argument `1 - s` from which `ζ(s)` overflows, unless it is a zero.
 *
 * `2 (2π)^-300 Γ(300)` is about `1e373`, and `sin(πs/2)` at the double nearest
 * to a zero there is about `1e-13`.
 */
const OVERFLOW_LIMIT: number = 300;

/**
 * Difference `π - Math.PI`.
 */
const PI_ERROR: number = 1.2246467991473532e-16;

/**
 * Argument at and below which the functional equation replaces Borwein's
 * series.
 *
 * Closer to `0`, `1 - s` rounds too near the pole of `ζ(1 - s)`, which the
 * small `sin(πs/2)` must cancel. Borwein's series has no such loss there.
 */
const NEGATIVE_LIMIT: number = -0.1;
