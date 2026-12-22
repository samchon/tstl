//================================================================
/**
 * @packageDocumentation
 * @module std
 */
//================================================================
// The dispatch to the rational approximations ports Boost.Math, tag
// boost-1.93.0: include/boost/math/special_functions/gamma.hpp
// (lgamma_imp_final).
//
//  Copyright John Maddock 2006-7, 2013-20.
//  Copyright Paul A. Bristow 2007, 2013-14.
//  Copyright Nikhar Agrawal 2013-14
//  Copyright Christopher Kormanyos 2013-14, 2020, 2024
//  Copyright Matt Borland 2024.
//  Use, modification and distribution are subject to the
//  Boost Software License, Version 1.0. (See accompanying file
//  LICENSE_1_0.txt or copy at http://www.boost.org/LICENSE_1_0.txt)
//
// The full license text is in THIRD_PARTY_NOTICES.md.
import { MathUtil } from "../../internal/numeric/MathUtil";
import { _Lgamma_small } from "../../internal/numeric/_Lgamma_small";
import { tgamma } from "./tgamma";

/**
 * Evaluate the natural logarithm of the gamma function.
 *
 * Returns `log(tgamma(x))`. From the square root of the machine epsilon up to
 * `15`, Boost.Math's rational approximations give it instead, which keep the
 * relative precision near the zeros at `1` and `2`. Between `0` and that root,
 * `-ln(x) - γx` gives it. Past `x = 170` Stirling's series gives it, and below
 * `x = -170` the logarithm of the reflection formula. There the result stays
 * finite where `Γ(x)` is positive, even where `tgamma(x)` overflows or
 * underflows.
 *
 * C++ `std::lgamma` returns `ln|Γ(x)|`, and `Infinity` at the nonpositive
 * integers and at `±Infinity`. TSTL returns `NaN` where `Γ(x)` is negative,
 * such as `lgamma(-0.5)`, and at the negative integers, `-0` and `-Infinity`.
 *
 * @param x Argument.
 * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/gamma.hpp
 * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/detail/lgamma_small.hpp
 * @see https://dlmf.nist.gov/5.11.E1
 * @see https://dlmf.nist.gov/5.5.E3
 */
export function lgamma(x: number): number {
  if (x === Infinity) return Infinity;
  // AS BOOST'S lgamma_imp_final: THE RATIONAL APPROXIMATIONS KEEP THE
  // PRECISION NEAR THE ZEROS AT 1 AND 2, WHERE log(tgamma(x)) MAGNIFIES THE
  // ROUNDING OF Γ(x)
  else if (x >= ROOT_EPSILON && x < SMALL_LIMIT)
    return _Lgamma_small(x, x - 1, x - 2);
  // Γ(x) = 1/x - γ + O(x), WHICH OVERFLOWS BELOW x = 5.6e-309
  else if (x > 0 && x < ROOT_EPSILON) return -Math.log(x) - EULER * x;
  else if (x > STIRLING_LIMIT) return _Stirling(x);
  else if (x < -STIRLING_LIMIT && !Number.isInteger(x)) {
    // tgamma(x) UNDERFLOWS: TAKE THE LOGARITHM OF THE REFLECTION FORMULA,
    // WHERE tgamma(1 - x) > 0 LEAVES THE SIGN TO sin(pi * x)
    const sin: number = MathUtil.sin_pi(x);
    if (sin < 0) return NaN;
    return Math.log(Math.PI / sin) - lgamma(1 - x);
  }
  return Math.log(tgamma(x));
}

/**
 * Evaluate `ln Γ(x)` by Stirling's series.
 *
 * Keeps the terms up to `1 / (1260 x^5)`, which reach double precision past
 * `STIRLING_LIMIT`.
 *
 * @param x Argument above `STIRLING_LIMIT`.
 * @see https://dlmf.nist.gov/5.11.E1
 */
function _Stirling(x: number): number {
  const inverse: number = 1 / x;
  const square: number = inverse * inverse;
  return (
    (x - 0.5) * Math.log(x) -
    x +
    0.5 * Math.log(2 * Math.PI) +
    inverse * (1 / 12 - square * (1 / 360 - square / 1260))
  );
}

/**
 * Square root of the machine epsilon, below which `Γ(x) ~ 1/x - γ`.
 */
const ROOT_EPSILON: number = 0.1490116119384765625e-7;

/**
 * Euler-Mascheroni constant `γ`.
 */
const EULER: number = 0.5772156649015329;

/**
 * Bound of the rational approximations of `ln Γ`, as in Boost.
 */
const SMALL_LIMIT: number = 15;

/**
 * Argument magnitude beyond which `log(tgamma(x))` is avoided.
 *
 * Only the negative integers still use it beyond this magnitude.
 */
const STIRLING_LIMIT: number = 170;
