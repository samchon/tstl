//================================================================
/**
 * @packageDocumentation
 * @module std
 */
//================================================================
// Ported from Boost.Math, tag boost-1.93.0:
// include/boost/math/special_functions/gamma.hpp (gamma_imp, gamma_imp_final
// and sinpx) and include/boost/math/special_functions/lanczos.hpp
// (lanczos13m53).
//
//  Copyright John Maddock 2006-7, 2013-20.
//  Copyright Paul A. Bristow 2007, 2013-14.
//  Copyright Nikhar Agrawal 2013-14
//  Copyright Christopher Kormanyos 2013-14, 2020, 2024
//  Copyright Matt Borland 2024.
//  (C) Copyright John Maddock 2006.
//  Use, modification and distribution are subject to the
//  Boost Software License, Version 1.0. (See accompanying file
//  LICENSE_1_0.txt or copy at http://www.boost.org/LICENSE_1_0.txt)
//
// The full license text is in THIRD_PARTY_NOTICES.md.
import { MathUtil } from "../../internal/numeric/MathUtil";
import { _Evaluate_rational } from "../../internal/numeric/_Evaluate_rational";
import { _Unchecked_factorial } from "../../internal/numeric/_Unchecked_factorial";

/**
 * Evaluate the gamma function `Γ(x)`.
 *
 * Ports Boost.Math's `tgamma` for double precision. The integers below `170`
 * take `(x - 1)!` from a table of correctly rounded factorials, and arguments
 * below the square root of the machine epsilon take `1/x - γ`. Other positive
 * arguments use the Lanczos approximation `lanczos13m53`, which splits its
 * power where it would overflow before `e^(-x)` brings it back. Arguments in
 * `(-20, 0)` step up by `Γ(x) = Γ(x + 1) / x`, and from `-20` down the
 * reflection formula `Γ(x) = -π / (x sin(πx) Γ(-x))` applies.
 *
 * Boost reports an underflow and returns `0` where `Γ(-x)` or the product in
 * the reflection formula overflows. From `x = -170.62...` down to `-190`, where
 * `Γ(x)` can still be a nonzero double, TSTL steps up by `Γ(x) = Γ(x + 1) / x`
 * instead,
 * so the result underflows only where `Γ(x)` does, and with its sign.
 *
 * @param x Argument.
 * @returns `Γ(x)`: `±Infinity` at `±0`, `NaN` at the negative integers and at
 * `-Infinity`, and `Infinity` for `x > 171.6243769563027`.
 * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/gamma.hpp
 * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/lanczos.hpp
 * @see https://dlmf.nist.gov/5.5.E3
 */
export function tgamma(x: number): number {
  // C++ RETURNS ±Infinity AT ±0, WHERE BOOST REPORTS A POLE
  if (x === 0) return 1 / x;
  else if (x <= 0) {
    // A POLE, OR -Infinity, HAS NO VALUE
    if (Math.floor(x) === x) return NaN;
    else if (x < REFLECTION_LIMIT && x > UNDERFLOW_LIMIT)
      return tgamma(x + 1) / x;
    else if (x <= -20)
      // AN OVERFLOW OF Γ(-x) OR OF THE PRODUCT LEAVES A SIGNED ZERO
      return -Math.PI / (_Gamma_final(-x) * _Sinpx(x));
  }
  return _Gamma_final(x);
}

/**
 * Evaluate `Γ(z)` for `z > -20`, other than a nonpositive integer.
 *
 * @param z Argument.
 */
function _Gamma_final(z: number): number {
  let result: number = 1;
  // SHIFT z ABOVE ZERO
  while (z < 0) {
    result /= z;
    z += 1;
  }
  if (Math.floor(z) === z && z < MathUtil.MAX_FACTORIAL)
    result *= _Unchecked_factorial(z - 1);
  else if (z < ROOT_EPSILON) {
    // Γ(z) ~ 1/z - γ, WHICH OVERFLOWS BELOW 1 / MAX_VALUE
    if (z < 1 / Number.MAX_VALUE) result = Infinity;
    result *= 1 / z - EULER;
  } else {
    result *= _Evaluate_rational(LANCZOS_NUM, LANCZOS_DENOM, z);
    const zgh: number = z + LANCZOS_G - 0.5;
    const lzgh: number = Math.log(zgh);
    if (z * lzgh > LOG_MAX_VALUE) {
      // SPLIT THE POWER, OR IT OVERFLOWS BEFORE e^(-zgh) BRINGS IT BACK
      if ((lzgh * z) / 2 > LOG_MAX_VALUE) return Math.sign(result) * Infinity;
      const hp: number = Math.pow(zgh, z / 2 - 0.25);
      result *= hp / Math.exp(zgh);
      if (Number.MAX_VALUE / hp < result) return Math.sign(result) * Infinity;
      result *= hp;
    } else result *= Math.pow(zgh, z - 0.5) / Math.exp(zgh);
  }
  return result;
}

/**
 * Evaluate `z sin(πz)`, reducing `z` exactly before taking the sine.
 *
 * Boost's `sinpx` also takes a positive `z`, which the reflection formula
 * never passes.
 *
 * @param z Argument, negative and not an integer.
 */
function _Sinpx(z: number): number {
  let sign: number = 1;
  z = -z;
  let fl: number = Math.floor(z);
  let dist: number;
  if (fl % 2 !== 0) {
    fl += 1;
    dist = fl - z;
    sign = -sign;
  } else dist = z - fl;
  if (dist > 0.5) dist = 1 - dist;
  return sign * z * Math.sin(dist * Math.PI);
}

/**
 * Numerator of the Lanczos sum of `lanczos13m53`.
 */
const LANCZOS_NUM: readonly number[] = [
  23531376880.41076, 42919803642.6491, 35711959237.35567, 17921034426.03721,
  6039542586.352028, 1439720407.3117216, 248874557.86205417, 31426415.585400194,
  2876370.6289353725, 186056.26539522348, 8071.672002365816, 210.82427775157936,
  2.5066282746310002,
];

/**
 * Denominator of the Lanczos sum of `lanczos13m53`, the coefficients of
 * `z (z + 1) ... (z + 11)`.
 */
const LANCZOS_DENOM: readonly number[] = [
  0, 39916800, 120543840, 150917976, 105258076, 45995730, 13339535, 2637558,
  357423, 32670, 1925, 66, 1,
];

/**
 * Parameter `g` of `lanczos13m53`.
 */
const LANCZOS_G: number = 6.02468004077673;

/**
 * Euler-Mascheroni constant `γ`.
 */
const EULER: number = 0.5772156649015329;

/**
 * Square root of the machine epsilon, `2^-26`.
 */
const ROOT_EPSILON: number = 1.4901161193847656e-8;

/**
 * Boost's bound on `ln(Number.MAX_VALUE)` for double precision.
 */
const LOG_MAX_VALUE: number = 709;

/**
 * Point below which `Γ(1 - x)` in the reflection formula overflows.
 */
const REFLECTION_LIMIT: number = 1 - 171.6243769563027;

/**
 * Point below which `|Γ(x)|` rounds to zero at every double that is not an
 * integer.
 *
 * Next to a pole `-n`, `|Γ(x)|` is at most about `1 / (n! ulp(n))`, which falls
 * below half the smallest subnormal from `n = 184`.
 */
const UNDERFLOW_LIMIT: number = -190;
