/**
 * Complete elliptic integrals by the arithmetic-geometric mean.
 *
 * An algorithm independent of Carlson's integrals, for suites to check them
 * against: `K = π / (2 AGM(1, k'))` and
 * `E = K (1 - Σ 2^(n-1) c_n²)` with `c_0 = k`.
 *
 * @param k Elliptic modulus in `(-1, 1)`.
 * @returns `[K(k), E(k)]`.
 *
 * @reference M. Abramowitz and I. A. Stegun, "Handbook of Mathematical
 * Functions", section 17.6.
 */
export function agm_ellint(k: number): [number, number] {
  let a: number = 1;
  let b: number = Math.sqrt((1 - k) * (1 + k));
  let sum: number = (k * k) / 2;
  let power: number = 0.5;
  // QUADRATIC CONVERGENCE; STOP WITHIN A FEW ULPS, WHICH ROUNDING CAN HOLD
  while (Math.abs(a - b) > 4 * Number.EPSILON * a) {
    const c: number = (a - b) / 2;
    [a, b] = [(a + b) / 2, Math.sqrt(a * b)];
    power *= 2;
    sum += power * c * c;
  }
  const complete: number = Math.PI / (2 * a);
  return [complete, complete * (1 - sum)];
}
