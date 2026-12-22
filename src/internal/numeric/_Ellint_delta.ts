//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================

/**
 * Compute `1 - k² sin²(phi)`, the square under the root of every elliptic
 * integral.
 *
 * Near `|k| = 1` and `|phi| = π/2` the direct form cancels: the rounding of
 * `k²` is as large as a small result. There it adds the equal
 * `cos²(phi) + (1 - k)(1 + k) sin²(phi)`, whose terms are not negative and
 * whose differences are exact or nearly so.
 *
 * @param k Modulus in `[-1, 1]`.
 * @param sin Sine of the amplitude.
 * @param cos Cosine of the amplitude.
 */
export function _Ellint_delta(k: number, sin: number, cos: number): number {
  const product: number = k * k * sin * sin;
  return product > 0.5
    ? cos * cos + (1 - k) * (1 + k) * sin * sin
    : 1 - product;
}
