//================================================================
/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { MathUtil } from "../../internal/numeric/MathUtil";

/**
 * Evaluate the gamma function `Γ(x)`.
 *
 * The positive integers up to `23` give `(x - 1)!` exactly. Other arguments
 * from `1/2` use the Lanczos approximation, after `Γ(x) = (x - 1) Γ(x - 1)`
 * reduces an `x > 2` into `(1, 2]`. From `x = 171.6025...` the product of the
 * reduction factors overflows, so the approximation takes `x` unreduced.
 * Arguments below `1/2` use the reflection formula. From `x = -170.62...`,
 * where `Γ(1 - x)` overflows, `Γ(x) = Γ(x + 1) / x` first steps `x` up, so
 * the result underflows only where `Γ(x)` does.
 *
 * @param x Argument.
 * @returns `Γ(x)`: `±Infinity` at `±0`, `NaN` at the negative integers and at
 * `-Infinity`, and `Infinity` for `x > 171.6243769563027`.
 * @see https://en.wikipedia.org/wiki/Gamma_function
 * @see https://rosettacode.org/wiki/Gamma_function#JavaScript
 * @see https://dlmf.nist.gov/5.5.E3
 */
export function tgamma(x: number): number {
  if (x === 0) return 1 / x;
  else if (x < 0 && Number.isInteger(x)) return NaN;
  else if (Number.isInteger(x) && x <= EXACT_LIMIT) {
    // THE PRODUCT STAYS EXACT WHILE IT FITS THE DOUBLE MANTISSA
    let product: number = 1;
    for (let i: number = 2; i < x; ++i) product *= i;
    return product;
  } else if (x < 0.5)
    // Γ(1 - x) OVERFLOWS WHILE Γ(x) IS STILL SUBNORMAL: STEP UP BY
    // Γ(x) = Γ(x + 1) / x UNTIL THE REFLECTION FITS
    return x < REFLECTION_LIMIT && x > UNDERFLOW_LIMIT
      ? tgamma(x + 1) / x
      : Math.PI / (MathUtil.sin_pi(x) * tgamma(1 - x));
  else if (x > OVERFLOW_LIMIT) return Infinity;
  else if (x > 2) {
    // Γ(x) = (x-1)(x-2)...(y) Γ(y), y IN (1, 2]: LANCZOS LOSES ~x ULPS
    // THROUGH ITS POWER, THE PRODUCT ONLY ABOUT √x
    let product: number = 1;
    let y: number = x;
    while (y > 2) {
      y -= 1;
      product *= y;
    }
    if (product < Infinity) return product * _Lanczos(y);
  }
  return _Lanczos(x);
}

/**
 * Evaluate `Γ(x)` by the Lanczos approximation with `g = 7` and nine terms.
 *
 * @param x Argument, at least `1/2`.
 * @see https://en.wikipedia.org/wiki/Lanczos_approximation
 */
function _Lanczos(x: number): number {
  x -= 1;
  let a: number = P[0];
  const t: number = x + G + 0.5;
  for (let i: number = 1; i < P.length; ++i) a += P[i] / (x + i);

  // SPLIT THE POWER, OR IT OVERFLOWS BEFORE exp(-t) BRINGS IT BACK
  const half: number = Math.pow(t, (x + 0.5) / 2);
  return Math.sqrt(2 * Math.PI) * half * (half * Math.exp(-t)) * a;
}

/**
 * Coefficients of the Lanczos approximation for `g = 7`.
 */
const P: number[] = [
  0.99999999999980993, 676.5203681218851, -1259.1392167224028,
  771.32342877765313, -176.61502916214059, 12.507343278686905,
  -0.13857109526572012, 9.9843695780195716e-6, 1.5056327351493116e-7,
];

/**
 * Parameter `g` of the Lanczos approximation.
 */
const G: number = 7;

/**
 * Largest integer whose gamma, `22!`, the product computes exactly.
 */
const EXACT_LIMIT: number = 23;

/**
 * Point past which `Γ(x)` exceeds the largest double.
 */
const OVERFLOW_LIMIT: number = 171.6243769563027;

/**
 * Point below which `Γ(1 - x)` in the reflection formula overflows.
 */
const REFLECTION_LIMIT: number = 1 - OVERFLOW_LIMIT;

/**
 * Point below which `|Γ(x)|` rounds to zero at every double that is not an
 * integer.
 *
 * Next to a pole `-n`, `|Γ(x)|` is at most about `1 / (n! ulp(n))`, which falls
 * below half the smallest subnormal from `n = 184`.
 */
const UNDERFLOW_LIMIT: number = -190;
