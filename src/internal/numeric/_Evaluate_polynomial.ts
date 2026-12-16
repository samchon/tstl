//================================================================
/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
// Ported from Boost.Math, tag boost-1.93.0:
// include/boost/math/tools/rational.hpp (evaluate_polynomial).
//
//  (C) Copyright John Maddock 2006.
//  Use, modification and distribution are subject to the
//  Boost Software License, Version 1.0. (See accompanying file
//  LICENSE_1_0.txt or copy at http://www.boost.org/LICENSE_1_0.txt)
//
// The full license text is in THIRD_PARTY_NOTICES.md.

/**
 * Evaluate a polynomial by Horner's rule.
 *
 * @param poly Coefficients in increasing powers of `z`, at least one.
 * @param z Argument.
 * @returns `poly[0] + poly[1] z + ... + poly[n-1] z^(n-1)`.
 * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/tools/rational.hpp
 */
export function _Evaluate_polynomial(poly: readonly number[], z: number): number {
  let sum: number = poly[poly.length - 1];
  for (let i: number = poly.length - 2; i >= 0; --i) sum = sum * z + poly[i];
  return sum;
}
