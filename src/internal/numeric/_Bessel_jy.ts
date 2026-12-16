//================================================================
/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
// Ported from Boost.Math, tag boost-1.93.0:
// include/boost/math/special_functions/detail/bessel_jy.hpp.
//
//  Copyright (c) 2006 Xiaogang Zhang
//  Use, modification and distribution are subject to the
//  Boost Software License, Version 1.0. (See accompanying file
//  LICENSE_1_0.txt or copy at http://www.boost.org/LICENSE_1_0.txt)
//
// The full license text is in THIRD_PARTY_NOTICES.md.
import { BesselJyAsym } from "./BesselJyAsym";
import { BesselJySeries } from "./BesselJySeries";
import { MathUtil } from "./MathUtil";
import { _Tgamma1pm1 } from "./_Tgamma1pm1";

/**
 * Evaluate the Bessel functions `J_v(x)` and `Y_v(x)` by Boost.Math's
 * `bessel_jy`.
 *
 * The order splits into `v = n + u` with `n` the nearest integer and
 * `|u| <= 1/2`. Without `Y`, the power series gives `J` for `x < 5` or
 * `v > x²/4`. Otherwise:
 *
 * - below `x = 1`, where the second part of the series for `Y` stays below the
 *   machine epsilon, the power series give both;
 * - for an integer order below `x = ε`, the leading terms give `Y`;
 * - where `max(v, 1) < x ε^(1/8)`, the asymptotic amplitude and phase give
 *   both;
 * - above `x = 8`, Hankel's expansion gives both where its terms fall fast;
 * - up to `x = 2`, Temme's series gives `Y_u` and `Y_(u+1)`, upward recurrence
 *   gives `Y_v`, and the continued fraction CF1 for `J_(v+1) / J_v` with the
 *   Wronskian gives `J_v`;
 * - above `x = 2`, CF1 and backward recurrence give `J'_u / J_u`, Steed's
 *   complex continued fraction CF2 gives `(J'_u + iY'_u) / (J_u + iY_u)`, the
 *   Wronskian normalizes them, and upward recurrence gives `Y_v`.
 *
 * A negative order reflects through `J_(-v) = cos(vπ) J_v - sin(vπ) Y_v` and
 * `Y_(-v) = sin(vπ) J_v + cos(vπ) Y_v`.
 *
 * Boost raises an evaluation error where `|v|` exceeds the largest `int` or
 * where a recurrence needs `MathUtil.MAX_ITERATIONS` or more steps, and an
 * overflow error where a result overflows. TSTL returns `NaN` for the first two
 * and `±Infinity` for the last.
 *
 * @param v Order, not a negative integer: the callers reflect those by
 * `J_(-n) = (-1)^n J_n` and `Y_(-n) = (-1)^n Y_n`.
 * @param x Argument, positive and finite, or `NaN`, which gives `NaN`.
 * @param need_j Whether the caller uses `J_v(x)`.
 * @param need_y Whether the caller uses `Y_v(x)`.
 * @returns `[J_v(x), Y_v(x)]`, each `NaN` when not needed.
 * @see https://github.com/boostorg/math/blob/boost-1.93.0/include/boost/math/special_functions/detail/bessel_jy.hpp
 * @see N. M. Temme, "On the numerical evaluation of the ordinary Bessel
 * function of the second kind", Journal of Computational Physics 21 (1976),
 * pp. 343-350.
 * @see A. R. Barnett, D. H. Feng, J. W. Steed and L. J. B. Goldfarb, "Coulomb
 * wave functions for all real η and ρ", Computer Physics Communications 8
 * (1974), pp. 377-395.
 */
export function _Bessel_jy(
  v: number,
  x: number,
  need_j: boolean,
  need_y: boolean,
): [number, number] {
  const org_need_j: boolean = need_j;
  const org_need_y: boolean = need_y;
  let reflect: boolean = false;
  let cp: number = 0;
  let sp: number = 0;

  // A NaN x PASSES EVERY TEST BELOW, AND THE CONTINUED FRACTION CF1 WOULD RUN
  // ITS 10^8 TERMS WITHOUT CONVERGING
  if (Number.isNaN(x)) return [NaN, NaN];
  if (v < 0) {
    reflect = true;
    v = -v;
  }
  // AN ORDER BEYOND THE LARGEST int IS OUT OF REACH, THE INFINITE ONE INCLUDED
  if (!(v <= INT_MAX)) return [NaN, NaN];
  const n: number = Math.round(v);
  const u: number = v - n;

  if (reflect) {
    // u IS NOT ZERO, SO sp IS NOT EITHER: THE REFLECTION FORMULA NEEDS BOTH
    const z: number = u + (n % 2);
    cp = MathUtil.cos_pi(z);
    sp = MathUtil.sin_pi(z);
    need_j = true;
    need_y = true;
  }

  const W: number = 2 / (x * Math.PI);
  let Yv_scale: number = 1;
  let Jv: number;
  let Yv: number;
  // WHETHER THE REFLECTION FORMULA OR THE CALLER USES Y
  const use_y: boolean =
    (org_need_y && (!reflect || cp !== 0)) || (org_need_j && reflect);

  if (!need_y && (x < 5 || v > (x * x) / 4)) {
    Jv = BesselJySeries.bessel_j_small_z_series(v, x);
    Yv = NaN;
  } else if (
    x < 1 &&
    u !== 0 &&
    // ln((x/2)² / v), WHERE (x/2)² UNDERFLOWS FROM x = 3e-154 IN DOUBLE BUT
    // NOT IN THE LONG DOUBLE OF BOOST: THE SERIES WOULD CANCEL AT A TINY v
    Math.log(EPSILON / 2) > v * (2 * MathUtil.log_half(x) - Math.log(v))
  ) {
    // THE SERIES, WHERE TEMME'S METHOD CONVERGES SLOWLY OR NOT AT ALL
    Jv = need_j ? BesselJySeries.bessel_j_small_z_series(v, x) : NaN;
    if (use_y) [Yv, Yv_scale] = BesselJySeries.bessel_y_small_z_series(v, x);
    else Yv = NaN;
  } else if (u === 0 && x < EPSILON) {
    // ONLY Y REACHES HERE: J OF AN INTEGER ORDER TAKES THE SERIES ABOVE
    Jv = NaN;
    [Yv, Yv_scale] = BesselJySeries.bessel_yn_small_z(n, x);
  } else if (BesselJyAsym.asymptotic_bessel_large_x_limit(v, x)) {
    Yv = need_y ? BesselJyAsym.asymptotic_bessel_y_large_x_2(v, x) : NaN;
    Jv = need_j ? BesselJyAsym.asymptotic_bessel_j_large_x_2(v, x) : NaN;
  } else {
    const hankel: [number, number] | null = x > 8 ? _Hankel_PQ(v, x) : null;
    if (hankel !== null) {
      // chi = x - (v/2 + 1/4)π BY THE ADDITION FORMULAS, NOT ROUNDED
      const [p, q]: [number, number] = hankel;
      const mod_v: number = (v / 2 + 0.25) % 2;
      const sx: number = Math.sin(x);
      const cx: number = Math.cos(x);
      const sv: number = MathUtil.sin_pi(mod_v);
      const cv: number = MathUtil.cos_pi(mod_v);
      const sc: number = sx * cv - sv * cx;
      const cc: number = cx * cv + sx * sv;
      const chi: number = Math.SQRT2 / (ROOT_PI * Math.sqrt(x));
      Yv = chi * (p * sc + q * cc);
      Jv = chi * (p * cc - q * sc);
    } else if (x <= 2) {
      // TEMME'S SERIES FOR Y_u AND Y_(u+1), THEN UPWARD RECURRENCE FOR Y
      if (n >= MathUtil.MAX_ITERATIONS) return [NaN, NaN];
      let [prev, current]: [number, number] = _Temme_jy(u, x);
      let scale: number = 1;
      for (let k: number = 1; k <= n; ++k) {
        const fact: number = (2 * (u + k)) / x;
        if ((Number.MAX_VALUE - Math.abs(prev)) / fact < Math.abs(current)) {
          scale /= current;
          prev /= current;
          current = 1;
        }
        const next: number = fact * current - prev;
        prev = current;
        current = next;
      }
      Yv = prev;
      Jv = need_j ? (scale * W) / (Yv * _CF1_jy(v, x)[0] - current) : NaN;
      Yv_scale = scale;
    } else {
      // CF1 AND BACKWARD RECURRENCE FOR J'_u / J_u, FROM A TINY START. BOOST
      // REFUSES A LONG RECURRENCE AFTER CF1, WHICH COSTS ABOUT x TERMS: THE
      // RESULT IS THE SAME WHEN IT REFUSES FIRST
      if (n >= MathUtil.MAX_ITERATIONS) return [NaN, NaN];
      const [fv, s]: [number, number] = _CF1_jy(v, x);
      let prev: number = fv * s * INIT;
      let current: number = s * INIT;
      let ratio: number;
      let fu: number;
      if (v < MathUtil.MAX_FACTORIAL) {
        for (let k: number = n; k > 0; --k) {
          let next: number = (2 * (u + k) * current) / x - prev;
          // ONE BIT THAT DID NOT CANCEL KEEPS THE LOGIC BELOW SOUND
          if (next === 0) next = (prev * EPSILON) / 2;
          prev = current;
          current = next;
        }
        ratio = (s * INIT) / current;
        fu = prev / current;
      } else {
        // A LARGE ORDER MAY OVERFLOW THE RECURRENCE. THEN J_v UNDERFLOWS, BUT
        // Y STILL NEEDS J_(u+1) / J_u AND THE SIGN OF J_u: BOOST 1.93.0 STOPS
        // AND TAKES 1 FOR THE RATIO, WHICH GIVES A WRONG Y. DIVIDE BY |current|
        // INSTEAD, WHICH KEEPS THE RATIO AND THE SIGN, AND GO ON
        let over: boolean = false;
        for (let k: number = n; k > 0; --k) {
          const t: number = (2 * (u + k)) / x;
          if (t > 1 && Number.MAX_VALUE / t < Math.abs(current)) {
            over = true;
            prev /= Math.abs(current);
            current = Math.sign(current);
          }
          const next: number = t * current - prev;
          prev = current;
          current = next;
        }
        // J_v UNDERFLOWS TO A ZERO WITH THE SIGN OF THE RATIO, NOT BOOST'S +0
        ratio = over ? s * Math.sign(current) * 0 : (s * INIT) / current;
        fu = prev / current;
      }
      const [p, q]: [number, number] = _CF2_jy(u, x);
      const t: number = u / x - fu;
      let gamma: number = (p - t) / q;
      // ONE BIT THAT DID NOT CANCEL KEEPS THE LOGIC BELOW SOUND
      if (gamma === 0) gamma = (u * EPSILON) / x;
      const Ju: number =
        Math.sign(current) * Math.sqrt(W / (q + gamma * (p - t)));

      Jv = Ju * ratio;
      const Yu: number = gamma * Ju;
      const Yu1: number = Yu * (u / x - p - q / gamma);

      if (need_y) {
        // UPWARD RECURRENCE FOR Y
        prev = Yu;
        current = Yu1;
        for (let k: number = 1; k <= n; ++k) {
          const fact: number = (2 * (u + k)) / x;
          if ((Number.MAX_VALUE - Math.abs(prev)) / fact < Math.abs(current)) {
            prev /= current;
            Yv_scale /= current;
            current = 1;
          }
          const next: number = fact * current - prev;
          prev = current;
          current = next;
        }
        Yv = prev;
      } else Yv = NaN;
    }
  }

  // REPEATED RESCALING MAY UNDERFLOW THE SCALE TO A SIGNED ZERO, WHOSE SIGN
  // STILL HOLDS: BOOST 1.93.0 TAKES sign(0) = 0, WHICH GIVES NaN, OR 1
  const sign: number = Yv_scale < 0 || 1 / Yv_scale < 0 ? -1 : 1;
  if (reflect) {
    // sp IS NEVER ZERO FOR A FRACTIONAL ORDER
    const J: number =
      Number.MAX_VALUE * Math.abs(Yv_scale) < Math.abs(sp * Yv)
        ? org_need_j
          ? -Math.sign(sp) * Math.sign(Yv) * sign * Infinity
          : 0
        : cp * Jv - (sp * Yv) / Yv_scale;
    // THE OVERFLOW OF Y_(-v) TAKES THE SIGN OF cos(vπ) Y_v: BOOST 1.93.0
    // NEGATES IT, AS IF THE TERM WERE SUBTRACTED AS IN J_(-v)
    const Y: number =
      cp !== 0 && Number.MAX_VALUE * Math.abs(Yv_scale) < Math.abs(cp * Yv)
        ? org_need_y
          ? Math.sign(cp) * Math.sign(Yv) * sign * Infinity
          : 0
        : sp * Jv + (cp === 0 ? 0 : (cp * Yv) / Yv_scale);
    return [J, Y];
  }
  // WHERE ONLY J IS NEEDED, Y IS NaN OR A FINITE BY-PRODUCT OF HANKEL'S
  // EXPANSION, AND THE CALLER IGNORES IT
  const Y: number =
    Number.MAX_VALUE * Math.abs(Yv_scale) < Math.abs(Yv)
      ? Math.sign(Yv) * sign * Infinity
      : Yv / Yv_scale;
  return [Jv, Y];
}

/**
 * Evaluate Hankel's asymptotic series `P` and `Q` together.
 *
 * The series diverges unless `x` is very large, so it stops where a term ratio
 * reaches one half.
 *
 * @param v Order.
 * @param x Argument.
 * @returns `[P, Q]`, or `null` where the terms stopped falling fast.
 * @see https://dlmf.nist.gov/10.17.E3
 */
function _Hankel_PQ(v: number, x: number): [number, number] | null {
  const tolerance: number = 2 * EPSILON;
  let p: number = 1;
  let q: number = 0;
  let k: number = 1;
  const z8: number = 8 * x;
  let sq: number = 1;
  const mu: number = 4 * v * v;
  let term: number = 1;
  let ok: boolean = true;
  do {
    term *= (mu - sq * sq) / (k * z8);
    q += term;
    k += 1;
    sq += 2;
    const mult: number = (sq * sq - mu) / (k * z8);
    ok = Math.abs(mult) < 0.5;
    term *= mult;
    p += term;
    k += 1;
    sq += 2;
  } while (Math.abs(term) > tolerance * p && ok);
  return ok ? [p, q] : null;
}

/**
 * Evaluate `Y_v(x)` and `Y_(v+1)(x)` by Temme's series.
 *
 * @param v Order in `[-1/2, 1/2]`.
 * @param x Argument in `(0, 2]`.
 * @returns `[Y_v(x), Y_(v+1)(x)]`.
 */
function _Temme_jy(v: number, x: number): [number, number] {
  const gp: number = _Tgamma1pm1(v);
  const gm: number = _Tgamma1pm1(-v);
  const spv: number = MathUtil.sin_pi(v);
  const spv2: number = MathUtil.sin_pi(v / 2);
  const xp: number = MathUtil.pow_half(x, v);

  const a: number = MathUtil.log_half(x);
  const sigma: number = -a * v;
  // cosh σ AND sinh σ / v = -a sinh(σ) / σ, WHICH BOOST TAKES FROM e^(±σ).
  // FROM |σ| = 1 TAKE e^σ = (x/2)^-v INSTEAD: e^(±σ) OF THE ROUNDED σ LOSES
  // ABOUT |σ| UNITS IN THE LAST PLACE, WHICH BOOST'S LONG DOUBLE ABSORBS
  const small: boolean = Math.abs(sigma) < 1;
  const cosh: number = small ? Math.cosh(sigma) : (1 / xp + xp) / 2;
  const sinh_v: number = small
    ? (Math.abs(sigma) < EPSILON ? 1 : Math.sinh(sigma) / sigma) * -a
    : (1 / xp - xp) / (2 * v);
  const e: number =
    Math.abs(v) < EPSILON ? (v * Math.PI * Math.PI) / 2 : (2 * spv2 * spv2) / v;

  const g1: number =
    v === 0 ? -EULER : (gp - gm) / ((1 + gp) * (1 + gm) * 2 * v);
  const g2: number = (2 + gp + gm) / ((1 + gp) * (1 + gm) * 2);
  const vspv: number = Math.abs(v) < EPSILON ? 1 / Math.PI : v / spv;
  let f: number = (g1 * cosh + g2 * sinh_v) * 2 * vspv;

  let p: number = vspv / (xp * (1 + gm));
  let q: number = (vspv * xp) / (1 + gp);

  let g: number = f + e * q;
  let h: number = p;
  let coef: number = 1;
  let sum: number = coef * g;
  let sum1: number = coef * h;

  const v2: number = v * v;
  const coef_mult: number = (-x * x) / 4;

  for (let k: number = 1; k < MathUtil.MAX_ITERATIONS; ++k) {
    f = (k * f + p + q) / (k * k - v2);
    p /= k - v;
    q /= k + v;
    g = f + e * q;
    h = p - k * g;
    coef *= coef_mult / k;
    sum += coef * g;
    sum1 += coef * h;
    if (Math.abs(coef * g) < Math.abs(sum) * EPSILON) break;
  }
  return [-sum, (-2 * sum1) / x];
}

/**
 * Evaluate the continued fraction CF1 for `J_(v+1) / J_v` by the modified
 * Lentz method.
 *
 * @param v Order.
 * @param x Argument.
 * @returns `[J_(v+1)(x) / J_v(x), sign of the last denominator]`, the first
 * being `v / x - J'_v(x) / J_v(x)`.
 * @see W. J. Lentz, "Generating Bessel functions in Mie scattering
 * calculations using continued fractions", Applied Optics 15 (1976),
 * pp. 668-671.
 * @see https://dlmf.nist.gov/10.10.E1
 */
function _CF1_jy(v: number, x: number): [number, number] {
  const tolerance: number = 2 * EPSILON;
  let C: number = TINY;
  let f: number = TINY;
  let D: number = 0;
  let s: number = 1;
  for (let k: number = 1; k < MathUtil.MAX_ITERATIONS * 100; ++k) {
    const b: number = (2 * (v + k)) / x;
    C = b - 1 / C;
    D = b - D;
    if (C === 0) C = TINY;
    if (D === 0) D = TINY;
    D = 1 / D;
    const delta: number = C * D;
    f *= delta;
    if (D < 0) s = -s;
    if (Math.abs(delta - 1) < tolerance) break;
  }
  return [-f, s];
}

/**
 * Evaluate the continued fraction CF2 for
 * `p + iq = (J'_v + iY'_v) / (J_v + iY_v)` by the modified Lentz method in
 * real arithmetic.
 *
 * Boost replaces a vanishing `C` or `D` by a tiny value, which never happens
 * here: for `|v| <= 1/2` and `x > 2` the numerators `(k - 1/2)² - v²` are
 * nonnegative, so by induction the imaginary parts of `C_k` and of the
 * denominator of `D_k` stay at least `k + 1/2`.
 *
 * @param v Order in `[-1/2, 1/2]`.
 * @param x Argument, above `2`.
 * @returns `[p, q]`.
 * @see I. J. Thompson and A. R. Barnett, "Coulomb and Bessel functions of
 * complex arguments and order", Journal of Computational Physics 64 (1986),
 * pp. 490-509.
 */
function _CF2_jy(v: number, x: number): [number, number] {
  const tolerance: number = 2 * EPSILON;
  let Cr: number = -0.5 / x;
  let fr: number = Cr;
  let Ci: number = 1;
  let fi: number = Ci;
  const v2: number = v * v;
  let a: number = (0.25 - v2) / x;
  const br: number = 2 * x;
  let bi: number = 2;
  let temp: number = Cr * Cr + 1;
  Ci = bi + (a * Cr) / temp;
  Cr = br + a / temp;
  let Dr: number = br;
  let Di: number = bi;
  temp = Dr * Dr + Di * Di;
  Dr = Dr / temp;
  Di = -Di / temp;
  let delta_r: number = Cr * Dr - Ci * Di;
  let delta_i: number = Ci * Dr + Cr * Di;
  temp = fr;
  fr = temp * delta_r - fi * delta_i;
  fi = temp * delta_i + fi * delta_r;
  for (let k: number = 2; k < MathUtil.MAX_ITERATIONS; ++k) {
    a = k - 0.5;
    a *= a;
    a -= v2;
    bi += 2;
    temp = Cr * Cr + Ci * Ci;
    Cr = br + (a * Cr) / temp;
    Ci = bi - (a * Ci) / temp;
    Dr = br + a * Dr;
    Di = bi + a * Di;
    temp = Dr * Dr + Di * Di;
    Dr = Dr / temp;
    Di = -Di / temp;
    delta_r = Cr * Dr - Ci * Di;
    delta_i = Ci * Dr + Cr * Di;
    temp = fr;
    fr = temp * delta_r - fi * delta_i;
    fi = temp * delta_i + fi * delta_r;
    if (Math.abs(delta_r - 1) + Math.abs(delta_i) < tolerance) break;
  }
  return [fr, fi];
}

/**
 * Machine epsilon, `2^-52`.
 */
const EPSILON: number = Number.EPSILON;

/**
 * Square root of the least positive normal double, the substitute for a zero
 * denominator of the continued fractions.
 */
const TINY: number = Math.sqrt(MathUtil.MIN_NORMAL);

/**
 * Start of the backward recurrence, tiny to keep it from overflowing.
 */
const INIT: number = TINY;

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
