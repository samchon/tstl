//================================================================
/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
// Ported from Boost.Math, tag boost-1.93.0:
// include/boost/math/special_functions/detail/bessel_jy_series.hpp.
//
//  Copyright (c) 2011 John Maddock
//  Use, modification and distribution are subject to the
//  Boost Software License, Version 1.0. (See accompanying file
//  LICENSE_1_0.txt or copy at http://www.boost.org/LICENSE_1_0.txt)
//
// The full license text is in THIRD_PARTY_NOTICES.md.
import { lgamma } from "../../numeric/special_math/lgamma";
import { tgamma } from "../../numeric/special_math/tgamma";
import { MathUtil } from "./MathUtil";
import { _Log_gamma } from "./_Log_gamma";

/**
 * Power series of `J_v` and `Y_v` as `x` tends to zero, ported from
 * Boost.Math's `bessel_jy_series.hpp`.
 *
 * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/detail/bessel_jy_series.hpp
 */
export namespace BesselJySeries {
  /**
   * Evaluate `J_v(x)` by its power series as `x` tends to zero.
   *
   * Converges rapidly for `x` much below `v`.
   *
   * @param v Order, nonnegative.
   * @param x Argument, positive.
   * @returns `J_v(x)`.
   * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/detail/bessel_jy_series.hpp
   * @see https://dlmf.nist.gov/10.2.E2
   */
  export function bessel_j_small_z_series(v: number, x: number): number {
    const prefix: number = bessel_series_prefix(v, x);
    if (prefix === 0) return prefix;
    return prefix * _Sum(x, v);
  }

  /**
   * Evaluate `(x/2)^v / Γ(v+1)`, the leading factor of the power series of
   * `J_v` and `I_v`.
   *
   * Boost takes the power and `Γ` below `v = 170`, the `max_factorial` of
   * double, and `exp(v ln(x/2) - ln Γ(v+1))` from there, which loses about
   * `|v ln(x/2) - ln Γ(v+1)|` units in the last place. Boost evaluates a
   * double in long double, whose `max_factorial` is `1754`, so TSTL keeps the
   * power and `Γ` wherever `Γ(v+1)` is finite in double.
   *
   * @param v Order, nonnegative.
   * @param x Argument, positive.
   * @returns `(x/2)^v / Γ(v+1)`.
   * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/detail/bessel_jy_series.hpp
   */
  export function bessel_series_prefix(v: number, x: number): number {
    const gamma: number = tgamma(v + 1);
    return gamma < Infinity
      ? MathUtil.pow_half(x, v) / gamma
      : Math.exp(v * MathUtil.log_half(x) - lgamma(v + 1));
  }

  /**
   * Evaluate `Y_v(x)` by its power series as `x` tends to zero.
   *
   * Takes `Y_v = -(Γ(v) / π) (x/2)^-v Σ_a - (Γ(-v) cos(vπ) / π) (x/2)^v Σ_b`,
   * which cancels nothing while the second part stays below the first by the
   * machine epsilon. The caller ensures that it does and that `v` is not an
   * integer.
   *
   * @param v Order, positive and not an integer.
   * @param x Argument, positive.
   * @returns `[Y_v(x) · scale, scale]`, with the scale below one where
   * `Y_v(x)` alone would overflow.
   * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/detail/bessel_jy_series.hpp
   * @see https://dlmf.nist.gov/10.2.E3
   */
  export function bessel_y_small_z_series(
    v: number,
    x: number,
  ): [number, number] {
    let p: number = MathUtil.log_half(x);
    let scale: number = 1;
    let prefix: number;
    const need_logs: boolean =
      v >= MathUtil.MAX_FACTORIAL || LOG_MAX_VALUE / v < Math.abs(p);

    if (!need_logs) {
      let gam: number = tgamma(v);
      p = MathUtil.pow_half(x, v);
      if (Number.MAX_VALUE * p < gam) {
        scale /= gam;
        gam = 1;
      }
      prefix = -gam / (Math.PI * p);
    } else {
      p = v * p;
      prefix = lgamma(v) - Math.log(Math.PI) - p;
      if (LOG_MAX_VALUE < prefix) {
        prefix -= Math.log(Number.MAX_VALUE / 4);
        scale /= Number.MAX_VALUE / 4;
        if (LOG_MAX_VALUE < prefix) return [-Infinity, 1];
      }
      prefix = -Math.exp(prefix);
    }
    let result: number = prefix * _Sum(x, -v);

    if (!need_logs) prefix = (tgamma(-v) * MathUtil.cos_pi(v) * p) / Math.PI;
    else {
      const [log, sign]: [number, number] = _Log_gamma(-v);
      prefix = (Math.exp(log + p) * sign) / Math.PI;
    }
    result -= scale * prefix * _Sum(x, v);
    return [result, scale];
  }

  /**
   * Evaluate `Y_n(z)` by the leading terms of its series as `z` tends to zero.
   *
   * @param n Order, a nonnegative integer.
   * @param z Argument, positive and below the machine epsilon.
   * @returns `[Y_n(z) · scale, scale]`, with the scale below one where
   * `Y_n(z)` alone would overflow.
   * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/detail/bessel_jy_series.hpp
   * @see https://dlmf.nist.gov/10.8.E1
   */
  export function bessel_yn_small_z(n: number, z: number): [number, number] {
    if (n === 0) return [(2 / Math.PI) * (MathUtil.log_half(z) + EULER), 1];
    else if (n === 1)
      return [
        (z / Math.PI) * MathUtil.log_half(z) -
          2 / (Math.PI * z) -
          (z / (2 * Math.PI)) * (1 - 2 * EULER),
        1,
      ];
    else if (n === 2)
      return [
        ((z * z) / (4 * Math.PI)) * MathUtil.log_half(z) -
          4 / (Math.PI * z * z) -
          ((z * z) / (8 * Math.PI)) * (3 / 2 - 2 * EULER),
        1,
      ];

    const p: number = MathUtil.pow_half(z, n);
    let result: number = -tgamma(n) / Math.PI;
    let scale: number = 1;
    if (p * Number.MAX_VALUE < Math.abs(result)) {
      const div: number = Number.MAX_VALUE / 8;
      result /= div;
      scale /= div;
    }
    return [result / p, scale];
  }

  /**
   * Sum `Σ (-x²/4)^k / (k! (1 + a)(2 + a)...(k + a))` until a term falls
   * below the machine epsilon times the sum.
   *
   * @param x Argument.
   * @param a Shift of the denominators: `v` for `J_v`, `-v` for `Y_v`.
   */
  function _Sum(x: number, a: number): number {
    const half: number = x / 2;
    const mult: number = half * -half;
    let term: number = 1;
    let result: number = 0;
    let next: number;
    let k: number = 0;
    let counter: number = MathUtil.MAX_ITERATIONS;
    do {
      next = term;
      ++k;
      term *= mult / (k * (k + a));
      result += next;
    } while (Math.abs(EPSILON * result) < Math.abs(next) && --counter > 0);
    return result;
  }

  /**
   * Machine epsilon, the tolerance of the series.
   */
  const EPSILON: number = Number.EPSILON;

  /**
   * Euler-Mascheroni constant `γ`.
   */
  const EULER: number = 0.5772156649015329;

  /**
   * Boost's bound on `ln(Number.MAX_VALUE)` for double precision.
   */
  const LOG_MAX_VALUE: number = 709;
}
