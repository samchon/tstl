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
 * Evaluate the Riemann zeta function for the real argument `arg`.
 *
 * Nonnegative arguments use Borwein's accelerated alternating series;
 * negative ones use the functional equation, which also gives exact zeros
 * at the negative even integers.
 *
 * @param arg Real argument.
 * @returns The zeta function value, with `Infinity` at `1`.
 *
 * @reference http://en.cppreference.com/w/cpp/numeric/special_math/riemann_zeta
 * @reference P. Borwein, "An efficient algorithm for the Riemann zeta
 * function", Canadian Mathematical Society Conference Proceedings 27 (2000),
 * pp. 29-34.
 */
export function riemann_zeta(arg: number): number {
  if (arg === 1) return Infinity;
  else if (arg === Infinity) return 1;
  else if (arg < 0) return _Negative(arg);
  else return _Borwein(arg);
}

/**
 * Borwein's algorithm 2: an alternating series for `(1 - 2^(1-s)) ζ(s)`
 * whose error falls below `3 / (3 + √8)^n`.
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
 * The functional equation `ζ(s) = 2^s π^(s-1) sin(πs/2) Γ(1-s) ζ(1-s)`,
 * through logarithms once `Γ(1-s)` would overflow.
 */
function _Negative(s: number): number {
  if (s % 2 === 0) return 0;

  const sin: number = MathUtil.sin_pi(s / 2);
  const t: number = 1 - s;
  if (t < GAMMA_LIMIT)
    return (
      Math.pow(2, s) *
      Math.pow(Math.PI, s - 1) *
      sin *
      tgamma(t) *
      _Borwein(t)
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
 * `d_k = n Σ_{i=0..k} (n+i-1)! 4^i / ((n-i)! (2i)!)` for `k = 0..n`.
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

/** Terms of Borwein's series: `3 / (3 + √8)^30` is below `1e-22`. */
const D: number[] = _Borwein_coefficients(30);

/** Argument below which `Γ` stays finite. */
const GAMMA_LIMIT: number = 170;
