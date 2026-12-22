//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
// The evaluation at positive arguments ports Boost.Math, tag boost-1.93.0:
// include/boost/math/special_functions/beta.hpp (beta_imp).
//
//  (C) Copyright John Maddock 2006.
//  (C) Copyright Matt Borland 2024.
//  Use, modification and distribution are subject to the
//  Boost Software License, Version 1.0. (See accompanying file
//  LICENSE_1_0.txt or copy at http://www.boost.org/LICENSE_1_0.txt)
//
// The full license text is in THIRD_PARTY_NOTICES.md.
import { Lanczos } from "../../internal/numeric/Lanczos";
import { MathUtil } from "../../internal/numeric/MathUtil";
import { _Subnormal_loss } from "../../internal/numeric/_Subnormal_loss";
import { tgamma } from "./tgamma";

/**
 * Evaluate the beta function `B(x, y)`.
 *
 * Computes `tgamma(x) * tgamma(y) / tgamma(x + y)`. Where a gamma value or the
 * quotient overflows or vanishes, or where subnormal values cost it more
 * precision, Boost.Math's `beta` gives the result instead, which cancels the
 * powers of the three Lanczos approximations.
 *
 * Outside `x > 0, y > 0`, where C++ reports a domain error, the result is the
 * analytic continuation by the reflection formula of the gamma function. A zero
 * argument gives `±Infinity`, with the sign of that zero, unless the other
 * argument is `NaN`, infinite or a nonpositive integer, which gives `NaN`. A
 * nonpositive integer `x + y` gives `0` when neither argument is a nonpositive
 * integer. A negative integer argument gives `NaN`.
 *
 * An argument of `Infinity` gives the limit `0` beside a positive one, and
 * `NaN` beside any other. An argument of `-Infinity` gives `NaN`.
 *
 * @param x First argument.
 * @param y Second argument.
 * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/beta.hpp
 * @see https://en.wikipedia.org/wiki/Beta_function
 * @see https://dlmf.nist.gov/5.12.E1
 * @see https://dlmf.nist.gov/5.5.E3
 */
export function beta(x: number, y: number): number {
  const z: number = x + y;
  const gx: number = tgamma(x);
  const gy: number = tgamma(y);
  const gz: number = tgamma(z);
  const product: number = gx * gy;
  const direct: number = product / gz;
  // THE EVALUATION BELOW RAISES A ROUNDED RATIO TO THE LEAST OF THE THREE
  // MAGNITUDES, AND LOSES ABOUT AS MANY UNITS IN THE LAST PLACE
  const least: number = Math.min(Math.abs(x), Math.abs(y), Math.abs(z));
  if (
    _Subnormal_loss(direct, [gx, gy, product, gz]) <=
    MathUtil.ULP * (1 + least)
  )
    return direct;
  // B(x, y) ~ 1/x AS x -> 0
  else if (x === 0) return _Regular(y) ? 1 / x : NaN;
  else if (y === 0) return _Regular(x) ? 1 / y : NaN;
  // B(x, y) VANISHES AS x + y GROWS
  else if (x > 0 && y > 0)
    return z === Infinity ? 0 : _Beta_positive(x, y);
  // AT A POLE OF Γ(x) OR Γ(y), THE LIMIT HAS NO SINGLE SIGN, OR NONE AT ALL
  // WHERE Γ(x + y) HAS A POLE TOO. AN INFINITE OR NaN ARGUMENT ENDS HERE
  else if (!(_Regular(x) && _Regular(y))) return NaN;
  // 1 / Γ(x + y) VANISHES AT THE POLES OF Γ(x + y)
  else if (!_Regular(z)) return 0;
  else if (y > 0) return _Beta_mixed(x, y, z);
  else if (x > 0) return _Beta_mixed(y, x, z);

  // Γ(u) = π / (sin(πu) Γ(1 - u)) FOR ALL THREE, WHERE
  // Γ(1 - z) = Γ(2 - z) / (1 - z)
  const ratio: number = MathUtil.sin_pi(z) / MathUtil.sin_pi(x);
  return (
    (ratio * (Math.PI / MathUtil.sin_pi(y))) /
    ((1 - z) * _Beta_positive(1 - x, 1 - y))
  );
}

/**
 * Test whether `Γ` is finite at an argument.
 *
 * @param x Argument.
 * @returns Whether `x` is finite and not a nonpositive integer.
 */
function _Regular(x: number): boolean {
  return Math.abs(x) < Infinity && !(x <= 0 && Number.isInteger(x));
}

/**
 * Evaluate `B(x, y)` for arguments of opposite signs.
 *
 * @param x Negative argument, not an integer.
 * @param y Positive argument.
 * @param z Sum of the arguments, not a nonpositive integer.
 * @see https://dlmf.nist.gov/5.5.E3
 */
function _Beta_mixed(x: number, y: number, z: number): number {
  // Γ(x) / Γ(z) = sin(πz) Γ(1 - z) / (sin(πx) Γ(1 - x))
  if (z < 0)
    return (
      (MathUtil.sin_pi(z) / MathUtil.sin_pi(x)) * _Beta_positive(y, 1 - z)
    );
  // B(x, y) = B(x + 1, y) z / x, WHICH KEEPS THE RANGE NEXT TO x = 0
  else if (x > -1) return (_Beta_positive(x + 1, y) * z) / x;
  // Γ(x) Γ(-x) = -π / (x sin(πx))
  return -Math.PI / (MathUtil.sin_pi(x) * (x * _Beta_positive(-x, z)));
}

/**
 * Evaluate `B(a, b)` for positive arguments of a finite sum.
 *
 * Takes `(1 - b / cgh)^(a - b - 1/2)` through `log1p` for every `a`, where
 * Boost does so only for `a > 100` with a ratio near `1` and otherwise raises
 * the rounded ratio, whose error the exponent `a - b - 1/2` magnifies.
 *
 * @param a First argument.
 * @param b Second argument.
 * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/beta.hpp
 */
function _Beta_positive(a: number, b: number): number {
  if (a < b) [a, b] = [b, a];
  const c: number = a + b;

  if (c === a && b < Number.EPSILON) return 1 / b;
  else if (b === 1) return 1 / a;
  else if (a === 1) return 1 / b;
  else if (c < Number.EPSILON) return c / a / b;

  const agh: number = a + Lanczos.G - 0.5;
  const bgh: number = b + Lanczos.G - 0.5;
  const cgh: number = c + Lanczos.G - 0.5;
  // DIVIDE TWICE ABOVE 1e10, WHERE THE PRODUCTS CAN OVERFLOW
  const base: number =
    cgh > 1e10 ? (agh / cgh) * (bgh / cgh) : (agh * bgh) / (cgh * cgh);
  return (
    Lanczos.sum_expG_scaled(a) *
    (Lanczos.sum_expG_scaled(b) / Lanczos.sum_expG_scaled(c)) *
    Math.exp((a - 0.5 - b) * Math.log1p(-b / cgh)) *
    Math.pow(base, b) *
    Math.sqrt(Math.E / bgh)
  );
}
