//================================================================
/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
// Ported from Boost.Math, tag boost-1.93.0:
// include/boost/math/special_functions/gamma.hpp (tgammap1m1_imp).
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
import { _Lgamma_small } from "./_Lgamma_small";

/**
 * Evaluate `Γ(1 + dz) - 1` without cancellation.
 *
 * Takes `expm1` of `ln Γ(1 + dz)`, which the rational approximations of
 * {@link _Lgamma_small} give to a small absolute error. Only the branch for
 * `dz` in `[-1/2, 1/2]` is ported: Temme's series for the Bessel functions is
 * the only caller.
 *
 * @param dz Argument in `[-1/2, 1/2]`.
 * @returns `Γ(1 + dz) - 1`.
 * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/gamma.hpp
 */
export function _Tgamma1pm1(dz: number): number {
  // ln Γ(1 + dz) = ln Γ(2 + dz) - ln(1 + dz)
  if (dz < 0)
    return Math.expm1(-Math.log1p(dz) + _Lgamma_small(dz + 2, dz + 1, dz));
  return Math.expm1(_Lgamma_small(dz + 1, dz, dz - 1));
}
