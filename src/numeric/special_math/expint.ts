//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
// Ported from Boost.Math, tag boost-1.93.0:
// include/boost/math/special_functions/expint.hpp (expint_1_rational and
// expint_i_imp for 53 bits).
//
//  Copyright John Maddock 2007.
//  Copyright Matt Borland 2024.
//  Use, modification and distribution are subject to the
//  Boost Software License, Version 1.0. (See accompanying file
//  LICENSE_1_0.txt or copy at http://www.boost.org/LICENSE_1_0.txt)
//
// The full license text is in THIRD_PARTY_NOTICES.md.
import { _Evaluate_polynomial } from "../../internal/numeric/_Evaluate_polynomial";

/**
 * Evaluate the real exponential integral `Ei(x)`.
 *
 * Ports Boost.Math's rational approximations for double precision. Up to
 * `x = 6` the root of `Ei` at `0.3725...` is factored out, which keeps the
 * relative precision next to it. Negative arguments use `Ei(-t) = -E1(t)`.
 *
 * @param x Argument.
 * @returns `Ei(x)`, `-Infinity` at zero, `Infinity` at `Infinity` and `0` at
 * `-Infinity`.
 * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/expint.hpp
 * @see https://dlmf.nist.gov/6.2
 */
export function expint(x: number): number {
  if (x === 0) return -Infinity;
  else if (x === -Infinity) return 0;
  else if (x < 0) return -_E1(-x);
  else if (x <= 6) {
    const t: number = x - ROOT_HIGH - ROOT_LOW;
    return (
      t * _Rational(P6, Q6, x / 3 - 1) +
      (Math.abs(t) < 0.1 ? Math.log1p(t / ROOT) : Math.log(x / ROOT))
    );
  } else if (x <= 10)
    return (Math.exp(x) / x) * (Y10 + _Rational(P10, Q10, x / 2 - 4)) + x;
  else if (x <= 20)
    return (Math.exp(x) / x) * (Y20 + _Rational(P20, Q20, x / 5 - 3)) + x;
  else if (x <= 40)
    return (Math.exp(x) / x) * (Y40 + _Rational(P40, Q40, x / 10 - 3)) + x;
  else if (x === Infinity) return Infinity;

  // SPLIT THE EXPONENTIAL, SO THE RESULT OVERFLOWS ONLY WHEN IT MUST
  const sum: number = Y_INFINITE + _Rational(P_INFINITE, Q_INFINITE, 1 / x);
  return ((sum * Math.exp(x - 40)) / x) * EXP_40 + x;
}

/**
 * Evaluate the exponential integral `E1(t)`.
 *
 * Boost returns `0` from `t = 708`. TSTL evaluates the same approximation
 * there, which keeps the subnormal results.
 *
 * @param t Argument, positive.
 */
function _E1(t: number): number {
  if (t <= 1) return _Rational(P1, Q1, t) + (t - Math.log(t) - Y1);
  const inverse: number = 1 / t;
  return (
    Math.exp(-t) * inverse * (1 + _Rational(P1_LARGE, Q1_LARGE, inverse))
  );
}

/**
 * Evaluate a rational function.
 *
 * @param num Numerator coefficients in increasing powers of `z`.
 * @param denom Denominator coefficients in increasing powers of `z`.
 * @param z Argument.
 */
function _Rational(
  num: readonly number[],
  denom: readonly number[],
  z: number,
): number {
  return _Evaluate_polynomial(num, z) / _Evaluate_polynomial(denom, z);
}

/**
 * Root of `Ei`.
 */
const ROOT: number = 0.3725074107813666;

/**
 * Leading 53 bits of the root of `Ei`.
 */
const ROOT_HIGH: number = 1677624236387711 / 4503599627370496;

/**
 * Rest of the root of `Ei` beside `ROOT_HIGH`.
 */
const ROOT_LOW: number = 1.3140183414386028e-17;

/**
 * Value of `e^40`.
 */
const EXP_40: number = 2.3538526683702e17;

/**
 * Constant of `E1` on `(0, 1]`.
 */
const Y1: number = 0.66373538970947265625;

/**
 * Numerator of `E1` on `(0, 1]`.
 */
const P1: readonly number[] = [
  0.0865197248079398, 0.03209136653035592, -0.2450882166397615,
  -0.036803173625794376, -0.003991671060811133, -0.00011150779292119786,
];

/**
 * Denominator of `E1` on `(0, 1]`.
 */
const Q1: readonly number[] = [
  1, 0.3709138765939701, 0.05677067710420753, 0.004273476000171037,
  0.00013104990079843468, -5.286110295202171e-7,
];

/**
 * Numerator of `E1` above `1`, in `1 / t`.
 */
const P1_LARGE: readonly number[] = [
  -1.2101319065772557e-19, -0.9999999999999988, -43.3058660811818,
  -724.5814827914625, -6046.825011271104, -27182.625446673395,
  -66598.26523454186, -86273.15677116495, -54844.45872264021,
  -14751.489578612845, -1185.4572031520104,
];

/**
 * Denominator of `E1` above `1`, in `1 / t`.
 */
const Q1_LARGE: readonly number[] = [
  1, 45.30586608118015, 809.1932149545503, 7417.376244546896,
  38129.55944848185, 113057.05869159632, 192104.04779022798, 180329.4983805018,
  86722.34034673347, 18455.412473772205, 1229.2078418240305,
  -0.776491285282331,
];

/**
 * Numerator of `Ei` on `(0, 6]`, in `x / 3 - 1`.
 */
const P6: readonly number[] = [
  2.986772243435986, 0.3563436187693774, 0.7808360762837308, 0.114670926327032,
  0.049943477357651526, 0.007262245933412282, 0.001154782372278043,
  0.0001164195236097652, 7.982963656792697e-6, 2.777056254402009e-7,
];

/**
 * Denominator of `Ei` on `(0, 6]`, in `x / 3 - 1`.
 */
const Q6: readonly number[] = [
  1, -1.170904123654139, 0.6221510984601675, -0.1951147820694954,
  0.039152343139296726, -0.005048001586637057, 0.0003890340074360654,
  -1.389725896017817e-5,
];

/**
 * Constant of `Ei` on `(6, 10]`.
 */
const Y10: number = 1.158985137939453125;

/**
 * Numerator of `Ei` on `(6, 10]`, in `x / 2 - 4`.
 */
const P10: readonly number[] = [
  0.001393240861994028, -0.034992122182388875, -0.026409552075413484,
  -0.007612240030054764, -0.0024749620959214364, -0.00037488591794210025,
  -5.5408627202488183e-5, -3.964876489248045e-6,
];

/**
 * Denominator of `Ei` on `(6, 10]`, in `x / 2 - 4`.
 */
const Q10: readonly number[] = [
  1, 0.7446255668232721, 0.32906109501176706, 0.10012862497731387,
  0.022385109912850636, 0.0036533419074231666, 0.0004024534085124768,
  2.6364963072025568e-5,
];

/**
 * Constant of `Ei` on `(10, 20]`.
 */
const Y20: number = 1.0869731903076171875;

/**
 * Numerator of `Ei` on `(10, 20]`, in `x / 5 - 3`.
 */
const P20: readonly number[] = [
  -0.008938910943569457, -0.048460773012713405, -0.06528104442222368,
  -0.04784475726473097, -0.02260592189237771, -0.007206036369174821,
  -0.0015594194703597204, -0.0002097500226602009, -1.386522003491826e-5,
];

/**
 * Denominator of `Ei` on `(10, 20]`, in `x / 5 - 3`.
 */
const Q20: readonly number[] = [
  1, 1.970172140390612, 1.8623246504307316, 1.0960143709033752,
  0.4388732857730889, 0.12253773197968611, 0.02334584782757693,
  0.002781707691633037, 0.00015915028116610875,
];

/**
 * Constant of `Ei` on `(20, 40]`.
 */
const Y40: number = 1.03937530517578125;

/**
 * Numerator of `Ei` on `(20, 40]`, in `x / 10 - 3`.
 */
const P40: readonly number[] = [
  -0.003561651489144476, -0.022993032035798232, -0.04498143504822779,
  -0.04537593830481934, -0.02720508372093807, -0.009944030598833508,
  -0.002075922678122917, -0.0001921780458577337, -1.131617847059114e-10,
];

/**
 * Denominator of `Ei` on `(20, 40]`, in `x / 10 - 3`.
 */
const Q40: readonly number[] = [
  1, 2.8435440884014858, 3.6599610090072394, 2.750884643442931,
  1.2985244073998399, 0.3832131985107945, 0.06511654554962813,
  0.004880710775192278,
];

/**
 * Constant of `Ei` above `40`.
 */
const Y_INFINITE: number = 1.013065338134765625;

/**
 * Numerator of `Ei` above `40`, in `1 / x`.
 */
const P_INFINITE: readonly number[] = [
  -0.013065338134765625, 0.19029710559486576, 94.73650945371972,
  -2516.3532367984426, 18932.0850014926, -38703.14313620567,
];

/**
 * Denominator of `Ei` above `40`, in `1 / x`.
 */
const Q_INFINITE: readonly number[] = [
  1, 61.97335928494399, -2354.562113234202, 22329.14594898931,
  -70126.24514039657, 54738.28331477755, 8297.162963565184,
];
