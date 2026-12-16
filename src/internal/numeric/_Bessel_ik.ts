//================================================================
/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
// Ported from Boost.Math, tag boost-1.93.0:
// include/boost/math/special_functions/detail/bessel_ik.hpp.
//
//  Copyright (c) 2006 Xiaogang Zhang
//  Copyright (c) 2024 Matt Borland
//  Use, modification and distribution are subject to the
//  Boost Software License, Version 1.0. (See accompanying file
//  LICENSE_1_0.txt or copy at http://www.boost.org/LICENSE_1_0.txt)
//
// The full license text is in THIRD_PARTY_NOTICES.md.
import { BesselJySeries } from "./BesselJySeries";
import { MathUtil } from "./MathUtil";
import { _Tgamma1pm1 } from "./_Tgamma1pm1";

/**
 * Evaluate the modified Bessel functions `I_v(x)` and `K_v(x)` by Boost.Math's
 * `bessel_ik`.
 *
 * The order splits into `v = n + u` with `n` the nearest integer and
 * `|u| <= 1/2`. Without `I`, where `|4v² - 25| / 8x < ε^(1/4)`, the first
 * terms of the asymptotic expansion give `K`. Otherwise Temme's series up to
 * `x = 2`, or Steed's continued fraction CF2 above it, give `K_u` and
 * `K_(u+1)`, and upward recurrence gives `K_v`. Where `K_u` leaves the normal
 * range, CF2 and the recurrence carry `e^x K` scaled by powers of two, which
 * the last step removes. `I_v` comes from its power series for `x < v/4`, and
 * otherwise from the continued fraction CF1 for `I_(v+1) / I_v` with the
 * Wronskian.
 *
 * Boost carries `e^x K` only where `K` alone is needed, since it evaluates a
 * double in long double, whose range holds `e^(-x)` up to `x = 11355`. In
 * double, `K_u` underflows from `x = 708`, so TSTL carries `e^x K` for `I` too
 * and removes the scale from `I_v` as from `K_v`.
 *
 * A negative order reflects through `I_(-v) = I_v + (2/π) sin(vπ) K_v`.
 *
 * Boost's branches that TSTL's callers cannot reach are left out: only the
 * caller of `I` passes a negative order, it returns `Infinity` itself where
 * `x >= 1000` and `v² < x`, which covers Boost's asymptotic expansion of
 * `I_v`, and `K_v` and the scale of its recurrence are positive.
 *
 * As Boost's `cyl_bessel_i_imp_final` does before it calls `bessel_ik`, `I`
 * alone of a positive order takes the power series for `x < v/4` at once,
 * without the recurrence over the order that `K` needs.
 *
 * Boost raises a rounding error where `|v|` exceeds the largest `int`, and an
 * overflow error where a result overflows. TSTL returns `NaN` for the first
 * and `±Infinity` for the second.
 *
 * @param v Order.
 * @param x Argument, positive and finite, or `NaN`, which gives `NaN`.
 * @param need_i Whether the caller uses `I_v(x)`, or only `K_v(x)`.
 * @returns `[I_v(x), K_v(x)]`, `I` being `NaN` when not needed, and `K` where
 * `I` takes the power series at once.
 * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/detail/bessel_ik.hpp
 * @see N. M. Temme, "On the numerical evaluation of the modified Bessel
 * function of the third kind", Journal of Computational Physics 19 (1975),
 * pp. 324-337.
 * @see I. J. Thompson and A. R. Barnett, "Modified Bessel functions I_v(z) and
 * K_v(z) of real order and complex argument, to selected accuracy", Computer
 * Physics Communications 47 (1987), pp. 245-257.
 */
export function _Bessel_ik(
  v: number,
  x: number,
  need_i: boolean,
): [number, number] {
  // A NaN x PASSES EVERY TEST BELOW, AND THE SERIES AND CONTINUED FRACTIONS
  // WOULD RUN TO THEIR LIMITS WITHOUT CONVERGING
  if (Number.isNaN(x)) return [NaN, NaN];
  // AS BOOST'S cyl_bessel_i_imp_final: THE SERIES CONVERGES FAST WHERE x IS
  // SMALL BESIDE v, AND SPARES THE RECURRENCE OVER v ORDERS
  else if (need_i && v > 0 && x / v < 0.25)
    return [_Bessel_i_small_z_series(v, x), NaN];

  let reflect: boolean = false;
  if (v < 0) {
    reflect = true;
    v = -v;
  }
  // AN ORDER BEYOND THE LARGEST int IS OUT OF REACH, THE INFINITE ONE INCLUDED
  if (!(v <= INT_MAX)) return [NaN, NaN];

  let scale: number = 1;
  let exp2_scale: number = 0;
  let use_scaled_k: boolean = false;

  const n: number = Math.round(v);
  const u: number = v - n;
  let Iv: number;
  let Kv: number;

  if (!need_i && Math.abs(4 * v * v - 25) / (8 * x) < FORTH_ROOT_EPSILON) {
    Iv = NaN;
    const mu: number = 4 * v * v;
    const eight_z: number = 8 * x;
    Kv =
      1 +
      (mu - 1) / eight_z +
      ((mu - 1) * (mu - 9)) / (2 * eight_z * eight_z) +
      ((mu - 1) * (mu - 9) * (mu - 25)) / (6 * eight_z * eight_z * eight_z);
    Kv *= (Math.exp(-x) * ROOT_PI) / Math.sqrt(2 * x);
  } else {
    const W: number = 1 / x;
    const [Ku, Ku1, Ku_scaled, Ku1_scaled]: [number, number, number, number] =
      x <= 2 ? [..._Temme_ik(u, x), 0, 0] : _CF2_ik(u, x);
    // BOOST CARRIES e^x K ONLY FOR K ALONE, AND ITS DOUBLES RUN IN LONG
    // DOUBLE, WHERE e^(-x) STAYS NORMAL UP TO x = 11355. IN DOUBLE K_u
    // UNDERFLOWS FROM x = 708, WHERE THE WRONSKIAN WOULD DIVIDE BY ZERO, SO I
    // TAKES e^x K TOO
    use_scaled_k =
      x > 2 && (Ku < MathUtil.MIN_NORMAL || Ku1 < MathUtil.MIN_NORMAL);
    let prev: number = use_scaled_k ? Ku_scaled : Ku;
    let current: number = use_scaled_k ? Ku1_scaled : Ku1;
    // UPWARD RECURRENCE FOR K
    for (let k: number = 1; k <= n; ++k) {
      const fact: number = (2 * (u + k)) / x;
      // WHETHER (MAX - |prev|) / fact > MAX: THEN THE STEP CANNOT OVERFLOW
      const safe: boolean =
        fact < 1 ? Number.MAX_VALUE * (1 - fact) > Math.abs(prev) : false;
      if (
        !safe &&
        (Number.MAX_VALUE - Math.abs(prev)) / fact < Math.abs(current)
      ) {
        if (use_scaled_k) {
          // RESCALE BY A POWER OF TWO, WHICH ROUNDS NOTHING
          const e2: number = _Exponent(current);
          prev = _Ldexp(prev, -e2);
          current = _Ldexp(current, -e2);
          exp2_scale += e2;
        } else {
          prev /= current;
          scale /= current;
          current = 1;
        }
      }
      const next: number = fact * current + prev;
      prev = current;
      current = next;
    }
    Kv = prev;
    const Kv1: number = current;

    if (!need_i) Iv = NaN;
    // BOOST TAKES THE ASYMPTOTIC EXPANSION WHERE lim < 10ε AND x > 100,
    // WHICH IMPLIES x > 2600 AND v² < x: I_v OVERFLOWS THERE, AND THE CALLER
    // RETURNS Infinity BEFORE COMING HERE
    else if (v > 0 && x / v < 0.25) Iv = _Bessel_i_small_z_series(v, x);
    else if (use_scaled_k) {
      // I_v = W / (K_(v+1) + K_v I_(v+1) / I_v), K_(v+1) = m 2^e e^(-x) WITH
      // m IN [1/2, 1), SO THE QUOTIENT BEFORE e^x 2^-e STAYS NORMAL
      const e2: number = _Exponent(Kv1);
      const m: number = _Ldexp(Kv1, -e2);
      Iv = _Exp_ldexp(
        W / (m * (1 + _CF1_ik(v, x) * (Kv / Kv1))),
        x,
        -exp2_scale - e2,
      );
    } else Iv = (scale * W) / (Kv * _CF1_ik(v, x) + Kv1);
  }

  // Kv HOLDS e^x K_v(x) / 2^exp2_scale WHERE use_scaled_k
  if (use_scaled_k) {
    Kv = _Exp_ldexp(Kv, -x, exp2_scale);
    scale = 1;
  }
  let I: number = Iv;
  // ONLY THE CALLER OF I REFLECTS
  if (reflect) {
    const z: number = u + (n % 2);
    const fact: number = (2 / Math.PI) * (MathUtil.sin_pi(z) * Kv);
    if (fact === 0) I = Iv;
    else if (Number.MAX_VALUE * scale < fact) I = Math.sign(fact) * Infinity;
    else I = Iv + fact / scale;
  }
  const K: number = Number.MAX_VALUE * scale < Kv ? Infinity : Kv / scale;
  return [I, K];
}

/**
 * Compute `y e^z 2^e` where `e^z` or `2^e` alone may leave the range of a
 * double.
 *
 * Splits `e^z` into `2^j` equal factors that are each normal and spreads the
 * binary exponent over them, so the partial products move monotonically from
 * `y` to the result and none leaves the range before the result does.
 *
 * @param y Positive normal double.
 * @param z Exponent of `e`.
 * @param e Integer exponent of `2`.
 * @returns `y e^z 2^e`, `Infinity` where it overflows.
 * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/detail/bessel_ik.hpp
 */
function _Exp_ldexp(y: number, z: number, e: number): number {
  const e2: number = _Exponent(y);
  let result: number = _Ldexp(y, -e2);
  let e_rem: number = e + e2;
  let zr: number = z;
  let parts: number = 1;
  while (Math.abs(zr) > -LOG_MIN_VALUE) {
    zr /= 2;
    parts *= 2;
  }
  const factor: number = Math.exp(zr);
  for (let i: number = 0; i < parts; ++i) {
    const e_i: number = Math.trunc(e_rem / (parts - i));
    e_rem -= e_i;
    const term: number = _Ldexp(factor, e_i);
    if (result > Number.MAX_VALUE / term) return Infinity;
    result *= term;
  }
  return result;
}

/**
 * Evaluate `I_v(x)` by its power series as `x` tends to zero.
 *
 * @param v Order, positive.
 * @param x Argument, positive.
 * @returns `I_v(x)`.
 * @see https://dlmf.nist.gov/10.25.E2
 */
function _Bessel_i_small_z_series(v: number, x: number): number {
  const prefix: number = BesselJySeries.bessel_series_prefix(v, x);
  if (prefix === 0) return prefix;

  const mult: number = (x * x) / 4;
  let term: number = 1;
  let result: number = 0;
  let next: number;
  let k: number = 0;
  let counter: number = MathUtil.MAX_ITERATIONS;
  do {
    next = term;
    ++k;
    term *= mult / k;
    term /= k + v;
    result += next;
  } while (Math.abs(EPSILON * result) < Math.abs(next) && --counter > 0);
  return prefix * result;
}

/**
 * Evaluate `K_v(x)` and `K_(v+1)(x)` by Temme's series.
 *
 * @param v Order in `[-1/2, 1/2]`.
 * @param x Argument in `(0, 2]`.
 * @returns `[K_v(x), K_(v+1)(x)]`.
 */
function _Temme_ik(v: number, x: number): [number, number] {
  const gp: number = _Tgamma1pm1(v);
  const gm: number = _Tgamma1pm1(-v);

  const a: number = MathUtil.log_half(x);
  // (x/2)^v BY pow, AS IN TEMME'S SERIES FOR Y: exp(v ln(x/2)) LOSES ABOUT
  // |v ln(x/2)| UNITS IN THE LAST PLACE AS x FALLS
  const b: number = MathUtil.pow_half(x, v);
  const sigma: number = -a * v;
  const c: number =
    Math.abs(v) < EPSILON ? 1 : MathUtil.sin_pi(v) / (v * Math.PI);
  // cosh σ AND sinh σ / v = -a sinh(σ) / σ, WHICH BOOST TAKES FROM e^(±σ).
  // FROM |σ| = 1 TAKE e^σ = (x/2)^-v INSTEAD: e^(±σ) OF THE ROUNDED σ LOSES
  // ABOUT |σ| UNITS IN THE LAST PLACE, WHICH BOOST'S LONG DOUBLE ABSORBS
  const small: boolean = Math.abs(sigma) < 1;
  const cosh: number = small ? Math.cosh(sigma) : (1 / b + b) / 2;
  const sinh_v: number = small
    ? (Math.abs(sigma) < EPSILON ? 1 : Math.sinh(sigma) / sigma) * -a
    : (1 / b - b) / (2 * v);
  const gamma1: number =
    Math.abs(v) < EPSILON ? -EULER : (0.5 / v) * (gp - gm) * c;
  const gamma2: number = ((2 + gp + gm) * c) / 2;

  let p: number = (gp + 1) / (2 * b);
  let q: number = ((1 + gm) * b) / 2;
  let f: number = (cosh * gamma1 + sinh_v * gamma2) / c;
  let coef: number = 1;
  let sum: number = coef * f;
  let sum1: number = coef * p;

  for (let k: number = 1; k < MathUtil.MAX_ITERATIONS; ++k) {
    f = (k * f + p + q) / (k * k - v * v);
    p /= k - v;
    q /= k + v;
    const h: number = p - k * f;
    coef *= (x * x) / (4 * k);
    sum += coef * f;
    sum1 += coef * h;
    if (Math.abs(coef * f) < Math.abs(sum) * EPSILON) break;
  }
  return [sum, (2 * sum1) / x];
}

/**
 * Evaluate the continued fraction CF1 for `I_(v+1) / I_v` by the modified
 * Lentz method.
 *
 * @param v Order.
 * @param x Argument.
 * @returns `I_(v+1)(x) / I_v(x)`.
 * @see W. J. Lentz, "Generating Bessel functions in Mie scattering
 * calculations using continued fractions", Applied Optics 15 (1976),
 * pp. 668-671.
 */
function _CF1_ik(v: number, x: number): number {
  const tolerance: number = 2 * EPSILON;
  let C: number = TINY;
  let f: number = TINY;
  let D: number = 0;
  for (let k: number = 1; k < MathUtil.MAX_ITERATIONS; ++k) {
    const b: number = (2 * (v + k)) / x;
    // EVERY TERM IS POSITIVE, SO NEITHER C NOR D VANISHES AS IN BOOST'S GUARD
    C = b + 1 / C;
    D = 1 / (b + D);
    const delta: number = C * D;
    f *= delta;
    if (Math.abs(delta - 1) <= tolerance) break;
  }
  return f;
}

/**
 * Evaluate `K_v(x)` and `K_(v+1)(x)` by Steed's continued fraction CF2 for
 * `U(v + 3/2, 2v + 1, 2x) / U(v + 1/2, 2v + 1, 2x)`.
 *
 * @param v Order in `[-1/2, 1/2]`.
 * @param x Argument, above `2`.
 * @returns `[K_v(x), K_(v+1)(x), e^x K_v(x), e^x K_(v+1)(x)]`, the last two
 * `0` unless one of the first two is below the least normal double.
 */
function _CF2_ik(v: number, x: number): [number, number, number, number] {
  let a: number = v * v - 0.25;
  let b: number = 2 * (x + 1);
  let D: number = 1 / b;
  let f: number = D;
  let delta: number = D;
  let prev: number = 0;
  let current: number = 1;
  let C: number = -a;
  let Q: number = C;
  let S: number = 1 + Q * delta;

  for (let k: number = 2; k < MathUtil.MAX_ITERATIONS; ++k) {
    // CONTINUED FRACTION f = z1 / z0
    a -= 2 * (k - 1);
    b += 2;
    D = 1 / (b + a * D);
    delta *= b * D - 1;
    f += delta;

    // SERIES S = 1 + Σ C_n z_n / z_0, WITH THE FORWARD RECURRENCE FOR q
    const q: number = (prev - (b - 2) * current) / a;
    prev = current;
    current = q;
    C *= -a / k;
    Q += C * q;
    S += Q * delta;
    // NORMALIZE q, prev, current AND C WHERE q GROWS SMALL AND C LARGE
    if (q < EPSILON) {
      C *= q;
      prev /= q;
      current /= q;
    }
    if (Math.abs(Q * delta) < Math.abs(S) * EPSILON) break;
  }

  const ratio: number = (0.5 + v + x + (v * v - 0.25) * f) / x;
  const Kv: number =
    -x < LOG_MIN_VALUE
      ? Math.exp(0.5 * Math.log(Math.PI / (2 * x)) - x - Math.log(S))
      : (Math.sqrt(Math.PI / (2 * x)) * Math.exp(-x)) / S;
  const Kv1: number = Kv * ratio;
  if (Kv < MathUtil.MIN_NORMAL || Kv1 < MathUtil.MIN_NORMAL) {
    const Kv_scaled: number = Math.sqrt(Math.PI / 2) / Math.sqrt(x) / S;
    return [Kv, Kv1, Kv_scaled, Kv_scaled * ratio];
  }
  return [Kv, Kv1, 0, 0];
}

/**
 * Exponent `e` of a positive normal double `y = m 2^e`, with `m` in
 * `[1/2, 1)`, as `frexp` gives it.
 *
 * @param y Positive normal double.
 */
function _Exponent(y: number): number {
  VIEW.setFloat64(0, y);
  return ((VIEW.getUint16(0) >> 4) & 0x7ff) - 1022;
}

/**
 * Multiply `y` by `2^e` in two exact steps, as `ldexp` does.
 *
 * @param y Value.
 * @param e Integer exponent.
 */
function _Ldexp(y: number, e: number): number {
  const half: number = Math.trunc(e / 2);
  return y * Math.pow(2, half) * Math.pow(2, e - half);
}

/**
 * Buffer through which {@link _Exponent} reads the bits of a double.
 */
const VIEW: DataView = new DataView(new ArrayBuffer(8));

/**
 * Machine epsilon, `2^-52`.
 */
const EPSILON: number = Number.EPSILON;

/**
 * Fourth root of the machine epsilon, `2^-13`.
 */
const FORTH_ROOT_EPSILON: number = 0.1220703125e-3;

/**
 * Square root of the least positive normal double, the substitute for a zero
 * denominator of the continued fraction.
 */
const TINY: number = Math.sqrt(MathUtil.MIN_NORMAL);

/**
 * Boost's bound on `ln(MathUtil.MIN_NORMAL)` for double precision.
 */
const LOG_MIN_VALUE: number = -708;

/**
 * Largest `int`, the bound of the order.
 */
const INT_MAX: number = 2147483647;

/**
 * Euler-Mascheroni constant `γ`.
 */
const EULER: number = 0.5772156649015329;

/**
 * Square root of `π`.
 */
const ROOT_PI: number = 1.772453850905516;
