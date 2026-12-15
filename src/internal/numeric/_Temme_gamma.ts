//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================

/**
 * Gamma quantities of Temme's series for the Bessel functions of order `mu`.
 *
 * Built from the Taylor series of `1 / Γ(z)`, so `gam1` keeps full precision
 * as `mu` approaches zero, where its defining difference would cancel.
 *
 * @param mu Order in `[-1/2, 1/2]`.
 * @returns `[gam1, gam2, 1 / Γ(1 + mu), 1 / Γ(1 - mu)]`, where
 * `gam1 = (1/Γ(1-mu) - 1/Γ(1+mu)) / (2 mu)` and
 * `gam2 = (1/Γ(1-mu) + 1/Γ(1+mu)) / 2`.
 *
 * @reference M. Abramowitz and I. A. Stegun, "Handbook of Mathematical
 * Functions", formula 6.1.34.
 * @reference N. M. Temme, "On the numerical evaluation of the ordinary
 * Bessel function of the second kind", Journal of Computational Physics 21
 * (1976), pp. 343-350.
 */
export function _Temme_gamma(
  mu: number,
): [number, number, number, number] {
  // 1 / Γ(1 + z) = Σ c_k z^(k-1): ODD k BUILD gam2, EVEN k BUILD -gam1
  const square: number = mu * mu;
  let gam1: number = 0;
  let gam2: number = 0;
  for (let k: number = C.length - 1; k >= 0; k -= 2) {
    gam1 = gam1 * square + C[k];
    gam2 = gam2 * square + C[k - 1];
  }
  gam1 = -gam1;
  return [gam1, gam2, gam2 - mu * gam1, gam2 + mu * gam1];
}

/** Taylor coefficients `c_1 .. c_26` of `1 / Γ(z)`. */
const C: number[] = [
  1.0, 0.5772156649015329, -0.6558780715202538, -0.0420026350340952,
  0.1665386113822915, -0.0421977345555443, -0.009621971527877,
  0.007218943246663, -0.0011651675918591, -0.0002152416741149,
  0.0001280502823882, -0.0000201348547807, -0.0000012504934821,
  0.000001133027232, -0.0000002056338417, 0.000000006116095, 0.0000000050020075,
  -0.0000000011812746, 0.0000000001043427, 0.0000000000077823,
  -0.0000000000036968, 0.00000000000051, -0.0000000000000206,
  -0.0000000000000054, 0.0000000000000014, 0.0000000000000001,
];
