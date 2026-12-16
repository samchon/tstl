//================================================================
/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
// Ported from Boost.Math, tag boost-1.93.0:
// include/boost/math/tools/rational.hpp (evaluate_rational).
//
//  (C) Copyright John Maddock 2006.
//  Use, modification and distribution are subject to the
//  Boost Software License, Version 1.0. (See accompanying file
//  LICENSE_1_0.txt or copy at http://www.boost.org/LICENSE_1_0.txt)
//
// The full license text is in THIRD_PARTY_NOTICES.md.

/**
 * Evaluate a rational function without overflow at a large argument.
 *
 * Above `z = 1` both polynomials are evaluated in `1 / z`, from their highest
 * coefficient, so neither overflows before the division.
 *
 * @param num Numerator coefficients in increasing powers of `z`.
 * @param denom Denominator coefficients, as many as `num`.
 * @param z Argument.
 * @returns `num(z) / denom(z)`.
 * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/tools/rational.hpp
 */
export function _Evaluate_rational(
  num: readonly number[],
  denom: readonly number[],
  z: number,
): number {
  const count: number = num.length;
  let s1: number;
  let s2: number;
  if (z <= 1) {
    s1 = num[count - 1];
    s2 = denom[count - 1];
    for (let i: number = count - 2; i >= 0; --i) {
      s1 = s1 * z + num[i];
      s2 = s2 * z + denom[i];
    }
  } else {
    z = 1 / z;
    s1 = num[0];
    s2 = denom[0];
    for (let i: number = 1; i < count; ++i) {
      s1 = s1 * z + num[i];
      s2 = s2 * z + denom[i];
    }
  }
  return s1 / s2;
}
