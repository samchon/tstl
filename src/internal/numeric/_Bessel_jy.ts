//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { BesselSeries } from "./BesselSeries";
import { MathUtil } from "./MathUtil";
import { _Recurrence } from "./_Recurrence";
import { _Temme_gamma } from "./_Temme_gamma";

/**
 * Evaluate the Bessel functions `J_v(x)` and `Y_v(x)` together.
 *
 * The order splits into `v = mu + nl`, with `|mu| <= 1/2` when `x < 2` and
 * `0 <= mu <= x - 1/2` otherwise. A continued fraction (Lentz's method) gives
 * `J'_v / J_v`. Its rounding error grows with `x`. The fraction stops after
 * `MathUtil.MAX_ITERATIONS` terms, short of convergence once `x - v` exceeds
 * about that count. Downward recurrence carries the ratio to `mu`. `Y_mu` and
 * `Y_(mu+1)` come from Temme's series when `x < 2` and from Steed's complex
 * continued fraction otherwise. The Wronskian normalizes `J`, and upward
 * recurrence, which is stable for `Y`, returns to `v`. Below
 * `BesselSeries.LIMIT` the power series gives `J` instead. When
 * `x >= HANKEL_LIMIT` and `v² < x / 4`, Hankel's asymptotic expansion gives
 * both.
 *
 * @param v Order, nonnegative.
 * @param x Argument, positive.
 * @returns `[J_v(x), Y_v(x)]`, both `NaN` when `nl` exceeds
 * `MathUtil.MAX_ITERATIONS`: for `v >= 1e6 + 1/2` when `x < 2`, and for
 * `v - x >= 1e6 - 1/2` otherwise.
 * @see N. M. Temme, "On the numerical evaluation of the ordinary Bessel
 * function of the second kind", Journal of Computational Physics 21 (1976),
 * pp. 343-350.
 * @see I. J. Thompson and A. R. Barnett, "Coulomb and Bessel functions of
 * complex arguments and order", Journal of Computational Physics 64 (1986),
 * pp. 490-509.
 */
export function _Bessel_jy(v: number, x: number): [number, number] {
  if (x >= HANKEL_LIMIT && v * v < x / 4) return _Hankel(v, x);

  const nl: number =
    x < 2 ? Math.floor(v + 0.5) : Math.max(0, Math.floor(v - x + 1.5));
  // THE RECURRENCES TAKE nl STEPS: AN ORDER THAT NEEDS MORE THAN
  // MAX_ITERATIONS OF THEM, THE INFINITE ONE INCLUDED, IS OUT OF REACH
  if (nl > MathUtil.MAX_ITERATIONS) return [NaN, NaN];
  const mu: number = v - nl;
  if (x < BesselSeries.LIMIT) {
    // THE WRONSKIAN BELOW CANCELS AS x FALLS: THE SERIES GIVES J THERE
    const [ymu, y1]: [number, number] = _Temme(mu, x);
    return [BesselSeries.evaluate(v, x, -1), _Upward(mu, nl, x, ymu, y1)];
  }
  const xi: number = 1 / x;
  const xi2: number = 2 * xi;
  const w: number = xi2 / Math.PI;

  // CONTINUED FRACTION FOR J'_v / J_v; ITS DENOMINATORS GIVE THE SIGN OF J_v
  let sign: number = 1;
  let h: number = Math.max(v * xi, TINY);
  let b: number = xi2 * v;
  let d: number = 0;
  let c: number = h;
  for (let i: number = 0; i < MathUtil.MAX_ITERATIONS; ++i) {
    b += xi2;
    d = b - d;
    if (Math.abs(d) < TINY) d = TINY;
    c = b - 1 / c;
    if (Math.abs(c) < TINY) c = TINY;
    d = 1 / d;
    const delta: number = c * d;
    h *= delta;
    if (d < 0) sign = -sign;
    if (Math.abs(delta - 1) < EPSILON) break;
  }

  // DOWNWARD RECURRENCE FROM v TO mu ON AN UNNORMALIZED, RESCALED SEQUENCE
  let start: number = sign;
  let jl: number = start;
  let jpl: number = h * start;
  let factor: number = v * xi;
  for (let l: number = nl; l >= 1; --l) {
    const next: number = factor * jl + jpl;
    factor -= xi;
    jpl = factor * next - jl;
    jl = next;
    if (Math.abs(jl) > RESCALE) {
      jl /= RESCALE;
      jpl /= RESCALE;
      start /= RESCALE;
    }
  }
  if (jl === 0) jl = EPSILON;
  const f: number = jpl / jl;

  // J_mu, Y_mu AND Y_(mu+1)
  let jmu: number;
  let ymu: number;
  let y1: number;
  if (x < 2) {
    [ymu, y1] = _Temme(mu, x);
    const ymup: number = mu * xi * ymu - y1;
    jmu = w / (ymup - f * ymu);
  } else {
    const [p, q]: [number, number] = _Steed(mu, x);
    const gamma: number = (p - f) / q;
    jmu = Math.sqrt(w / ((p - f) * gamma + q));
    if (jl < 0) jmu = -jmu;
    ymu = jmu * gamma;
    const ymup: number = ymu * (p + q / gamma);
    y1 = mu * xi * ymu - ymup;
  }

  return [(start * jmu) / jl, _Upward(mu, nl, x, ymu, y1)];
}

/**
 * Carry `Y` by upward recurrence from orders `mu` and `mu + 1` to `mu + nl`.
 *
 * The upward recurrence is stable for `Y`.
 *
 * @param mu Order of `ymu`.
 * @param nl Number of steps.
 * @param x Argument, positive.
 * @param ymu `Y_mu(x)`.
 * @param y1 `Y_(mu+1)(x)`.
 * @returns `Y_(mu+nl)(x)`.
 */
function _Upward(
  mu: number,
  nl: number,
  x: number,
  ymu: number,
  y1: number,
): number {
  const xi2: number = 2 / x;
  return _Recurrence(
    ymu,
    y1,
    nl,
    (i: number, current: number, previous: number): number =>
      (mu + i) * xi2 * current - previous,
  );
}

/**
 * Evaluate `Y_mu(x)` and `Y_(mu+1)(x)` by Temme's series.
 *
 * @param mu Order in `[-1/2, 1/2]`.
 * @param x Argument in `(0, 2)`.
 * @returns `[Y_mu(x), Y_(mu+1)(x)]`.
 */
function _Temme(mu: number, x: number): [number, number] {
  const [gam1, gam2, gampl, gammi]: [number, number, number, number] =
    _Temme_gamma(mu);
  const mu2: number = mu * mu;
  const half: number = 0.5 * x;
  const pimu: number = Math.PI * mu;
  const fact: number = Math.abs(pimu) < EPSILON ? 1 : pimu / Math.sin(pimu);
  // x / 2 VANISHES AT x = 5e-324: TAKE ln(2) - ln(x) THERE ONLY, AS THE REST
  // OF THE SERIES USES THE ROUNDED x / 2 TOO
  const d: number = half > 0 ? -Math.log(half) : Math.LN2 - Math.log(x);
  const e: number = mu * d;
  const fact2: number = Math.abs(e) < EPSILON ? 1 : Math.sinh(e) / e;
  let ff: number =
    (2 / Math.PI) * fact * (gam1 * Math.cosh(e) + gam2 * fact2 * d);
  const exp: number = Math.exp(e);
  let p: number = exp / (gampl * Math.PI);
  let q: number = 1 / (exp * Math.PI * gammi);
  const pimu2: number = 0.5 * pimu;
  const fact3: number = Math.abs(pimu2) < EPSILON ? 1 : Math.sin(pimu2) / pimu2;
  const r: number = Math.PI * pimu2 * fact3 * fact3;
  const square: number = -half * half;

  let c: number = 1;
  let sum: number = ff + r * q;
  let sum1: number = p;
  for (let i: number = 1; i < MathUtil.MAX_ITERATIONS; ++i) {
    ff = (i * ff + p + q) / (i * i - mu2);
    c *= square / i;
    p /= i - mu;
    q /= i + mu;
    const delta: number = c * (ff + r * q);
    sum += delta;
    sum1 += c * p - i * delta;
    if (Math.abs(delta) < (1 + Math.abs(sum)) * EPSILON) break;
  }
  return [-sum, (-sum1 * 2) / x];
}

/**
 * Evaluate `p + iq = (J'_mu + iY'_mu) / (J_mu + iY_mu)` by Steed's method.
 *
 * @param mu Order in `[0, x - 1/2]`.
 * @param x Argument, at least `2`.
 * @returns `[p, q]`.
 */
function _Steed(mu: number, x: number): [number, number] {
  const xi: number = 1 / x;
  let a: number = 0.25 - mu * mu;
  let p: number = -0.5 * xi;
  let q: number = 1;
  const br: number = 2 * x;
  let bi: number = 2;
  let fact: number = (a * xi) / (p * p + q * q);
  let cr: number = br + q * fact;
  let ci: number = bi + p * fact;
  let den: number = br * br + bi * bi;
  let dr: number = br / den;
  let di: number = -bi / den;
  let dlr: number = cr * dr - ci * di;
  let dli: number = cr * di + ci * dr;
  let temp: number = p * dlr - q * dli;
  q = p * dli + q * dlr;
  p = temp;
  // NEITHER DENOMINATOR CAN VANISH: a <= (i - 1/2)², SO BY INDUCTION BOTH
  // IMAGINARY PARTS STAY ABOVE i + 1/2, AS 2i - a / (i - 1/2) >= i + 1/2
  for (let i: number = 2; i < MathUtil.MAX_ITERATIONS; ++i) {
    a += 2 * (i - 1);
    bi += 2;
    dr = a * dr + br;
    di = a * di + bi;
    fact = a / (cr * cr + ci * ci);
    cr = br + cr * fact;
    ci = bi - ci * fact;
    den = dr * dr + di * di;
    dr /= den;
    di /= -den;
    dlr = cr * dr - ci * di;
    dli = cr * di + ci * dr;
    temp = p * dlr - q * dli;
    q = p * dli + q * dlr;
    p = temp;
    if (Math.abs(dlr - 1) + Math.abs(dli) < EPSILON) break;
  }
  return [p, q];
}

/**
 * Evaluate `J_v(x)` and `Y_v(x)` by Hankel's asymptotic expansion.
 *
 * @param v Order, with `v² < x / 4`.
 * @param x Argument, at least `HANKEL_LIMIT`.
 * @returns `[J_v(x), Y_v(x)]`.
 * @see https://dlmf.nist.gov/10.17.E3
 * @see https://dlmf.nist.gov/10.17.E4
 */
function _Hankel(v: number, x: number): [number, number] {
  const mu: number = 4 * v * v;
  let term: number = 1;
  let p: number = 1;
  let q: number = 0;
  for (let k: number = 1; k < MathUtil.MAX_ITERATIONS; ++k) {
    // WITH x >= HANKEL_LIMIT AND v² < x / 4 EACH RATIO STAYS BELOW ONE UNTIL
    // k = 2x, LONG AFTER THE TERMS FALL UNDER EPSILON: NO DIVERGENCE CHECK
    term = (term * (mu - (2 * k - 1) ** 2)) / (k * 8 * x);
    switch (k % 4) {
      case 1:
        q += term;
        break;
      case 2:
        p -= term;
        break;
      case 3:
        q -= term;
        break;
      default:
        p += term;
    }
    if (Math.abs(term) < EPSILON * Math.abs(p)) break;
  }
  // chi = x - (v/2 + 1/4)π; ROUNDING x - (v/2 + 1/4)π WOULD LOSE THE PHASE
  // AS x GROWS, SO EXPAND cos(chi) AND sin(chi) WITH THE EXACT cos(x), sin(x)
  const phase: number = v / 2 + 0.25;
  const cos: number =
    Math.cos(x) * MathUtil.cos_pi(phase) + Math.sin(x) * MathUtil.sin_pi(phase);
  const sin: number =
    Math.sin(x) * MathUtil.cos_pi(phase) - Math.cos(x) * MathUtil.sin_pi(phase);
  const scale: number = Math.sqrt(2 / (Math.PI * x));
  return [scale * (p * cos - q * sin), scale * (p * sin + q * cos)];
}

/**
 * Relative change below which a series or continued fraction stops.
 */
const EPSILON: number = 1e-16;
/**
 * Smallest magnitude of the terms of the continued fraction for `J'_v / J_v`.
 */
const TINY: number = 1e-300;
/**
 * Magnitude above which the downward recurrence scales its terms down.
 */
const RESCALE: number = 1e250;
/**
 * Smallest argument for Hankel's asymptotic expansion.
 */
const HANKEL_LIMIT: number = 1000;
