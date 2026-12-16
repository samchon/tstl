//================================================================
/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
// Ported from Boost.Math, tag boost-1.93.0:
// include/boost/math/special_functions/detail/lgamma_small.hpp
// (lgamma_small_imp for 64-bit and narrower mantissas).
//
//  (C) Copyright John Maddock 2006.
//  (C) Copyright Matt Borland 2024.
//  Use, modification and distribution are subject to the
//  Boost Software License, Version 1.0. (See accompanying file
//  LICENSE_1_0.txt or copy at http://www.boost.org/LICENSE_1_0.txt)
//
// The full license text is in THIRD_PARTY_NOTICES.md.
import { _Evaluate_polynomial } from "./_Evaluate_polynomial";

/**
 * Evaluate `ln Γ(z)` for small `z` by rational approximations.
 *
 * Shifts `z` into `[1, 3)`, by `ln Γ(z) = ln Γ(z + 1) - ln z` below `1` and
 * by `ln Γ(z) = ln Γ(z - 1) + ln(z - 1)` from `3`. It then takes
 * `ln Γ(z) = (z - 1)(z - 2)(Y + R)` on `[1, 3/2]` and on `[3/2, 2]`, and
 * `ln Γ(z) = (z - 2)(z + 1)(Y + R)` on `[2, 3)`, each with a rational `R` of
 * small absolute error beside the constant `Y`. The factors `z - 1` and
 * `z - 2` keep the relative precision near the zeros at `1` and `2`.
 *
 * @param z Argument, at least the square root of the machine epsilon.
 * @param zm1 `z - 1`, exact where `z` is near `1`.
 * @param zm2 `z - 2`, exact where `z` is near `2`.
 * @returns `ln Γ(z)`.
 * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/detail/lgamma_small.hpp
 */
export function _Lgamma_small(z: number, zm1: number, zm2: number): number {
  let result: number = 0;
  // ln Γ(1) = ln Γ(2) = 0
  if (zm1 === 0 || zm2 === 0) return result;
  else if (z > 2) {
    // REDUCE z INTO [2, 3)
    if (z >= 3) {
      do {
        z -= 1;
        result += Math.log(z);
      } while (z >= 3);
      zm2 = z - 2;
    }
    const r: number = zm2 * (z + 1);
    const R: number =
      _Evaluate_polynomial(P3, zm2) / _Evaluate_polynomial(Q3, zm2);
    return result + (r * Y3 + r * R);
  }

  // SHIFT z INTO [1, 2]
  if (z < 1) {
    result += -Math.log(z);
    zm2 = zm1;
    zm1 = z;
    z += 1;
  }
  if (z <= 1.5) {
    const r: number =
      _Evaluate_polynomial(P1, zm1) / _Evaluate_polynomial(Q1, zm1);
    const prefix: number = zm1 * zm2;
    return result + (prefix * Y1 + prefix * r);
  }
  const r: number = zm2 * zm1;
  const R: number =
    _Evaluate_polynomial(P2, -zm2) / _Evaluate_polynomial(Q2, -zm2);
  return result + (r * Y2 + r * R);
}

/**
 * Constant `Y` of the approximation on `[1, 3/2]`.
 */
const Y1: number = 0.5281534194946289;

/**
 * Numerator of `R(z - 1)` on `[1, 3/2]`.
 */
const P1: readonly number[] = [
  0.04906224540690395, -0.09691175301595212, -0.4149833583594954,
  -0.4065671242119384, -0.1584135863906922, -0.024014982064857155,
  -0.0010034668769627955,
];

/**
 * Denominator of `R(z - 1)` on `[1, 3/2]`.
 */
const Q1: readonly number[] = [
  0.1e1, 3.0234982984646304, 3.4873958536072385, 1.9141558827442668,
  0.5071377386143635, 0.05770397226904519, 0.001957681026011072,
];

/**
 * Constant `Y` of the approximation on `[3/2, 2]`.
 */
const Y2: number = 0.45201730728149414;

/**
 * Numerator of `R(2 - z)` on `[3/2, 2]`.
 */
const P2: readonly number[] = [
  -0.029232972183027003, 0.14421626775719232, -0.14244039073863127,
  0.05428096940550536, -0.008505359768683364, 0.0004311713426792973,
];

/**
 * Denominator of `R(2 - z)` on `[3/2, 2]`.
 */
const Q2: readonly number[] = [
  0.1e1, -1.5016935605448505, 0.846973248876495, -0.22009515181499575,
  0.02558279715597587, -0.0010066679553914337, -8.271935218912905e-7,
];

/**
 * Constant `Y` of the approximation on `[2, 3)`.
 */
const Y3: number = 0.15896368026733398;

/**
 * Numerator of `R(z - 2)` on `[2, 3)`.
 */
const P3: readonly number[] = [
  -0.01803556856784494, 0.02512664961998968, 0.049410315156753225,
  0.0172491608709614, -0.0002594535632054381, -0.0005410098692152044,
  -0.00003245886498259485,
];

/**
 * Denominator of `R(z - 2)` on `[2, 3)`.
 */
const Q3: readonly number[] = [
  0.1e1, 1.962029871977952, 1.4801966942423133, 0.5413914320717209,
  0.09885042511280101, 0.008213096746488934, 0.00022493629192211576,
  -2.2335276320861708e-7,
];
