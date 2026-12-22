//================================================================
/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
// Ported from Boost.Math, tag boost-1.93.0:
// include/boost/math/special_functions/lanczos.hpp (lanczos13m53).
//
//  (C) Copyright John Maddock 2006.
//  Use, modification and distribution are subject to the
//  Boost Software License, Version 1.0. (See accompanying file
//  LICENSE_1_0.txt or copy at http://www.boost.org/LICENSE_1_0.txt)
//
// The full license text is in THIRD_PARTY_NOTICES.md.
import { _Evaluate_rational } from "./_Evaluate_rational";

/**
 * Lanczos approximation of the gamma function, Boost's `lanczos13m53`.
 *
 * Gives `Γ(z) = sum(z) (z + G - 1/2)^(z - 1/2) / e^(z + G - 1/2)`.
 *
 * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/lanczos.hpp
 */
export namespace Lanczos {
  /**
   * Parameter `g` of the approximation.
   */
  export const G: number = 6.02468004077673;

  /**
   * Evaluate the Lanczos sum.
   *
   * @param z Argument, positive.
   */
  export function sum(z: number): number {
    return _Evaluate_rational(NUM, DENOM, z);
  }

  /**
   * Evaluate the Lanczos sum divided by `e^G`.
   *
   * @param z Argument, positive.
   */
  export function sum_expG_scaled(z: number): number {
    return _Evaluate_rational(NUM_EXPG_SCALED, DENOM, z);
  }
}

/**
 * Numerator of the Lanczos sum.
 */
const NUM: readonly number[] = [
  23531376880.41076, 42919803642.6491, 35711959237.35567, 17921034426.03721,
  6039542586.352028, 1439720407.3117216, 248874557.86205417, 31426415.585400194,
  2876370.6289353725, 186056.26539522348, 8071.672002365816, 210.82427775157936,
  2.5066282746310002,
];

/**
 * Numerator of the Lanczos sum divided by `e^G`.
 */
const NUM_EXPG_SCALED: readonly number[] = [
  56906521.913471565, 103794043.11634454, 86363131.2881386, 43338889.32467614,
  14605578.087685067, 3481712.154980646, 601859.6171681099, 75999.29304014542,
  6955.999602515376, 449.9445569063168, 19.519927882476175, 0.5098416655676656,
  0.006061842346248907,
];

/**
 * Denominator of the Lanczos sums, the coefficients of
 * `z (z + 1) ... (z + 11)`.
 */
const DENOM: readonly number[] = [
  0, 39916800, 120543840, 150917976, 105258076, 45995730, 13339535, 2637558,
  357423, 32670, 1925, 66, 1,
];
