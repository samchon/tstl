//================================================================
/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
// Ported from Boost.Math, tag boost-1.93.0:
// include/boost/math/special_functions/detail/bessel_jy_asym.hpp.
//
//  Copyright (c) 2007 John Maddock
//  Use, modification and distribution are subject to the
//  Boost Software License, Version 1.0. (See accompanying file
//  LICENSE_1_0.txt or copy at http://www.boost.org/LICENSE_1_0.txt)
//
// The full license text is in THIRD_PARTY_NOTICES.md.
import { MathUtil } from "./MathUtil";

/**
 * Asymptotic forms of `J_v` and `Y_v` for large `x`, ported from Boost.Math's
 * `bessel_jy_asym.hpp`.
 *
 * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/detail/bessel_jy_asym.hpp
 */
export namespace BesselJyAsym {
  /**
   * Evaluate `J_v(x)` by its asymptotic amplitude and phase for large `x`.
   *
   * @param v Order, nonnegative.
   * @param x Argument, large beside `v`.
   * @returns `J_v(x)`.
   * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/detail/bessel_jy_asym.hpp
   * @see https://dlmf.nist.gov/10.18.E17
   * @see https://dlmf.nist.gov/10.18.E18
   */
  export function asymptotic_bessel_j_large_x_2(v: number, x: number): number {
    // THE AMPLITUDE OF A FINITE x NEVER UNDERFLOWS, SO BOOST'S CHECK FOR ZERO
    // IS LEFT OUT
    const ampl: number = _Amplitude(v, x);
    const phase: number = _Phase_mx(v, x);
    // ADD x - (v/2 + 1/4)π TO THE PHASE BY THE ADDITION FORMULAS
    const cx: number = Math.cos(x);
    const sx: number = Math.sin(x);
    const ci: number = MathUtil.cos_pi(v / 2 + 0.25);
    const si: number = MathUtil.sin_pi(v / 2 + 0.25);
    const sin_phase: number =
      Math.cos(phase) * (cx * ci + sx * si) -
      Math.sin(phase) * (sx * ci - cx * si);
    return sin_phase * ampl;
  }

  /**
   * Evaluate `Y_v(x)` by its asymptotic amplitude and phase for large `x`.
   *
   * @param v Order, nonnegative.
   * @param x Argument, large beside `v`.
   * @returns `Y_v(x)`.
   * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/detail/bessel_jy_asym.hpp
   * @see https://dlmf.nist.gov/10.18.E17
   * @see https://dlmf.nist.gov/10.18.E18
   */
  export function asymptotic_bessel_y_large_x_2(v: number, x: number): number {
    // THE AMPLITUDE OF A FINITE x NEVER UNDERFLOWS, SO BOOST'S CHECK FOR ZERO
    // IS LEFT OUT
    const ampl: number = _Amplitude(v, x);
    const phase: number = _Phase_mx(v, x);
    // ADD x - (v/2 + 1/4)π TO THE PHASE BY THE ADDITION FORMULAS
    const cx: number = Math.cos(x);
    const sx: number = Math.sin(x);
    const ci: number = MathUtil.cos_pi(v / 2 + 0.25);
    const si: number = MathUtil.sin_pi(v / 2 + 0.25);
    const sin_phase: number =
      Math.sin(phase) * (cx * ci + sx * si) +
      Math.cos(phase) * (sx * ci - cx * si);
    return sin_phase * ampl;
  }

  /**
   * Test whether `x` is large enough beside `v` for the asymptotic forms.
   *
   * @param v Order.
   * @param x Argument.
   * @returns Whether `max(|v|, 1) < x ε^(1/8)`.
   * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/detail/bessel_jy_asym.hpp
   */
  export function asymptotic_bessel_large_x_limit(
    v: number,
    x: number,
  ): boolean {
    return Math.max(Math.abs(v), 1) < x * Math.sqrt(FORTH_ROOT_EPSILON);
  }

  /**
   * Evaluate the amplitude `√(J_v² + Y_v²)` for large `x`, Boost's
   * `asymptotic_bessel_amplitude`.
   *
   * @param v Order.
   * @param x Argument.
   * @see https://dlmf.nist.gov/10.18.E17
   */
  function _Amplitude(v: number, x: number): number {
    let s: number = 1;
    const mu: number = 4 * v * v;
    let txq: number = 2 * x;
    txq *= txq;

    s += (mu - 1) / (2 * txq);
    s += (3 * (mu - 1) * (mu - 9)) / (txq * txq * 8);
    s += (15 * (mu - 1) * (mu - 9) * (mu - 25)) / (txq * txq * txq * 8 * 6);

    return Math.sqrt((s * 2) / (Math.PI * x));
  }

  /**
   * Evaluate the phase of `J_v` and `Y_v` for large `x`, less
   * `x - (v/2 + 1/4)π`, Boost's `asymptotic_bessel_phase_mx`.
   *
   * @param v Order.
   * @param x Argument.
   * @see https://dlmf.nist.gov/10.18.E18
   */
  function _Phase_mx(v: number, x: number): number {
    const mu: number = 4 * v * v;
    let denom: number = 4 * x;
    const denom_mult: number = denom * denom;

    let s: number = 0;
    s += (mu - 1) / (2 * denom);
    denom *= denom_mult;
    s += ((mu - 1) * (mu - 25)) / (6 * denom);
    denom *= denom_mult;
    s += ((mu - 1) * (mu * mu - 114 * mu + 1073)) / (5 * denom);
    denom *= denom_mult;
    s +=
      ((mu - 1) * (5 * mu * mu * mu - 1535 * mu * mu + 54703 * mu - 375733)) /
      (14 * denom);
    return s;
  }

  /**
   * Fourth root of the machine epsilon, `2^-13`.
   */
  const FORTH_ROOT_EPSILON: number = 0.1220703125e-3;
}
