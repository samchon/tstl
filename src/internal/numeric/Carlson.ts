//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================

/**
 * Carlson's symmetric elliptic integrals.
 *
 * Each integral is evaluated by the duplication theorem: the arguments move
 * toward their mean until they agree within `TOLERANCE`, and a fifth order
 * Taylor expansion about the mean finishes the integral. The truncation error
 * is of order `TOLERANCE ** 6`, below double precision. Every argument must be
 * finite; the elliptic integrals pass arguments in `[0, 2]`.
 *
 * @see B. C. Carlson, "Numerical computation of real or complex elliptic
 * integrals", Numerical Algorithms 10 (1995), pp. 13-26.
 */
export namespace Carlson {
  /**
   * Evaluate `R_F(x, y, z)`, the integral of the first kind.
   *
   * @param x Nonnegative argument.
   * @param y Nonnegative argument.
   * @param z Positive argument.
   * @returns The integral, `Infinity` when `x` and `y` are both zero.
   */
  export function rf(x: number, y: number, z: number): number {
    if (x === 0 && y === 0) return Infinity;
    for (;;) {
      const lambda: number = _Lambda(x, y, z);
      x = (x + lambda) / 4;
      y = (y + lambda) / 4;
      z = (z + lambda) / 4;

      const mean: number = (x + y + z) / 3;
      const dx: number = (mean - x) / mean;
      const dy: number = (mean - y) / mean;
      const dz: number = (mean - z) / mean;
      if (_Converged(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)))) {
        const e2: number = dx * dy - dz * dz;
        const e3: number = dx * dy * dz;
        return (
          (1 + (e2 / 24 - 0.1 - (3 / 44) * e3) * e2 + e3 / 14) / Math.sqrt(mean)
        );
      }
    }
  }

  /**
   * Evaluate `R_D(x, y, z)`, the integral of the second kind.
   *
   * @param x Nonnegative argument.
   * @param y Positive argument.
   * @param z Positive argument.
   */
  export function rd(x: number, y: number, z: number): number {
    let sum: number = 0;
    let factor: number = 1;
    for (;;) {
      const lambda: number = _Lambda(x, y, z);
      sum += factor / (Math.sqrt(z) * (z + lambda));
      factor /= 4;
      x = (x + lambda) / 4;
      y = (y + lambda) / 4;
      z = (z + lambda) / 4;

      const mean: number = (x + y + 3 * z) / 5;
      const dx: number = (mean - x) / mean;
      const dy: number = (mean - y) / mean;
      const dz: number = (mean - z) / mean;
      if (_Converged(Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz)))) {
        const ea: number = dx * dy;
        const eb: number = dz * dz;
        const ec: number = ea - eb;
        const ed: number = ea - 6 * eb;
        const ee: number = ed + ec + ec;
        const series: number =
          1 +
          ed * (-3 / 14 + (9 / 88) * ed - (9 / 52) * dz * ee) +
          dz * (ee / 6 + dz * ((-9 / 22) * ec + dz * (3 / 26) * ea));
        return 3 * sum + (factor * series) / (mean * Math.sqrt(mean));
      }
    }
  }

  /**
   * Evaluate `R_J(x, y, z, p)`, the integral of the third kind.
   *
   * @param x Nonnegative argument.
   * @param y Nonnegative argument.
   * @param z Positive argument.
   * @param p Nonnegative argument.
   * @returns The integral, `Infinity` when `p` is zero or `x` and `y` are
   * both zero.
   */
  export function rj(x: number, y: number, z: number, p: number): number {
    if (p === 0 || (x === 0 && y === 0)) return Infinity;

    let sum: number = 0;
    let factor: number = 1;
    for (;;) {
      const sx: number = Math.sqrt(x);
      const sy: number = Math.sqrt(y);
      const sz: number = Math.sqrt(z);
      const lambda: number = sx * (sy + sz) + sy * sz;
      const alpha: number = (p * (sx + sy + sz) + sx * sy * sz) ** 2;
      const beta: number = p * (p + lambda) ** 2;
      sum += factor * rc(alpha, beta);
      factor /= 4;
      x = (x + lambda) / 4;
      y = (y + lambda) / 4;
      z = (z + lambda) / 4;
      p = (p + lambda) / 4;

      const mean: number = (x + y + z + 2 * p) / 5;
      const dx: number = (mean - x) / mean;
      const dy: number = (mean - y) / mean;
      const dz: number = (mean - z) / mean;
      const dp: number = (mean - p) / mean;
      if (
        _Converged(
          Math.max(Math.abs(dx), Math.abs(dy), Math.abs(dz), Math.abs(dp)),
        )
      ) {
        const ea: number = dx * (dy + dz) + dy * dz;
        const eb: number = dx * dy * dz;
        const ec: number = dp * dp;
        const ed: number = ea - 3 * ec;
        const ee: number = eb + 2 * dp * (ea - ec);
        const series: number =
          1 +
          ed * (-3 / 14 + (9 / 88) * ed - (9 / 52) * ee) +
          eb * (1 / 6 + dp * (-3 / 11 + dp * (3 / 26))) +
          dp * ea * (1 / 3 - dp * (3 / 22)) -
          (dp * ec) / 3;
        return 3 * sum + (factor * series) / (mean * Math.sqrt(mean));
      }
    }
  }

  /**
   * Evaluate `R_C(x, y)`, the degenerate case `R_F(x, y, y)`.
   *
   * @param x Nonnegative argument.
   * @param y Positive argument.
   */
  export function rc(x: number, y: number): number {
    for (;;) {
      const lambda: number = 2 * Math.sqrt(x) * Math.sqrt(y) + y;
      x = (x + lambda) / 4;
      y = (y + lambda) / 4;

      const mean: number = (x + 2 * y) / 3;
      const s: number = (y - mean) / mean;
      if (_Converged(Math.abs(s)))
        return (
          (1 + s * s * (0.3 + s * (1 / 7 + s * (0.375 + s * (9 / 22))))) /
          Math.sqrt(mean)
        );
    }
  }

  /**
   * Compute `λ = √x √y + √y √z + √z √x` of a duplication step.
   *
   * @param x First argument.
   * @param y Second argument.
   * @param z Third argument.
   */
  function _Lambda(x: number, y: number, z: number): number {
    const sx: number = Math.sqrt(x);
    const sy: number = Math.sqrt(y);
    const sz: number = Math.sqrt(z);
    return sx * (sy + sz) + sy * sz;
  }

  /**
   * Test whether the duplication has converged.
   *
   * It has when the deviation is below `TOLERANCE`. A `NaN` deviation counts
   * as converged, so a `NaN` argument flows into the result instead of looping
   * forever.
   *
   * @param deviation Largest relative deviation of the arguments from their
   * mean.
   */
  function _Converged(deviation: number): boolean {
    return !(deviation >= TOLERANCE);
  }

  /**
   * Relative deviation from the mean below which the duplication stops.
   */
  const TOLERANCE: number = 1e-3;
}
