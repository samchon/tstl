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
 * Evaluate the modified Bessel functions `I_v(x)` and `K_v(x)` together.
 *
 * The order splits into `v = mu + nl` with `|mu| <= 1/2`. A continued fraction
 * (Lentz's method) gives `I'_v / I_v`, and downward recurrence carries it to
 * `mu`. `K_mu` and `K_(mu+1)` come from Temme's series when `x < 2` and from
 * Steed's continued fraction otherwise. The Wronskian normalizes `I`, and
 * upward recurrence, which is stable for `K`, returns to `v`. Below
 * `BesselSeries.LIMIT` the power series gives `I` instead.
 *
 * Steed's fraction gives `K` times `e^x`, so the Wronskian gives `I` times
 * `e^-x`. The scaled `K` does not underflow and the scaled `I` does not
 * overflow until the last step removes the factors.
 *
 * From `x = OVERFLOW_LIMIT` with `v² < x`, where `I_v` overflows and `K_v`
 * underflows, the result is `[Infinity, 0]` without any of these steps.
 *
 * @param v Order, nonnegative.
 * @param x Argument, positive.
 * @returns `[I_v(x), K_v(x)]`. Outside the `[Infinity, 0]` case above, both
 * are `NaN` when `v >= 1e6 + 1/2`, whose `nl` exceeds
 * `MathUtil.MAX_ITERATIONS`.
 * @see N. M. Temme, "On the numerical evaluation of the modified Bessel
 * function of the third kind", Journal of Computational Physics 19 (1975),
 * pp. 324-337.
 * @see I. J. Thompson and A. R. Barnett, "Modified Bessel functions I_v(z) and
 * K_v(z) of real order and complex argument, to selected accuracy", Computer
 * Physics Communications 47 (1987), pp. 245-257.
 */
export function _Bessel_ik(v: number, x: number): [number, number] {
  // I_v(x) ~ e^(x - v² / 2x) / √(2πx) AND K_v(x) ~ √(π / 2x) e^(-x + v² / 2x)
  // LEAVE THE RANGE OF A DOUBLE, AND STEED'S FRACTION OVERFLOWS AS x GROWS
  if (x >= OVERFLOW_LIMIT && v * v < x) return [Infinity, 0];

  const nl: number = Math.floor(v + 0.5);
  // THE RECURRENCES TAKE nl STEPS: AN ORDER THAT NEEDS MORE THAN
  // MAX_ITERATIONS OF THEM, THE INFINITE ONE INCLUDED, IS OUT OF REACH
  if (nl > MathUtil.MAX_ITERATIONS) return [NaN, NaN];
  const mu: number = v - nl;
  if (x < BesselSeries.LIMIT) {
    // THE WRONSKIAN BELOW CANCELS AS x FALLS: THE SERIES GIVES I THERE
    const [kmu, k1]: [number, number] = _Temme(mu, x);
    return [BesselSeries.evaluate(v, x, 1), _Upward(mu, nl, x, kmu, k1)];
  }
  const xi: number = 1 / x;
  const xi2: number = 2 * xi;

  // CONTINUED FRACTION FOR I'_v / I_v
  let h: number = Math.max(v * xi, TINY);
  let b: number = xi2 * v;
  let d: number = 0;
  let c: number = h;
  for (let i: number = 0; i < MathUtil.MAX_ITERATIONS; ++i) {
    b += xi2;
    d = 1 / (b + d);
    c = b + 1 / c;
    const delta: number = c * d;
    h *= delta;
    if (Math.abs(delta - 1) < EPSILON) break;
  }

  // DOWNWARD RECURRENCE FROM v TO mu ON AN UNNORMALIZED, RESCALED SEQUENCE
  let start: number = 1;
  let il: number = start;
  let ipl: number = h * start;
  let factor: number = v * xi;
  for (let l: number = nl; l >= 1; --l) {
    const next: number = factor * il + ipl;
    factor -= xi;
    ipl = factor * next + il;
    il = next;
    if (il > RESCALE) {
      il /= RESCALE;
      ipl /= RESCALE;
      start /= RESCALE;
    }
  }
  const f: number = ipl / il;

  // K_mu AND K_(mu+1), SCALED BY e^x WHEN x >= 2
  const scaled: boolean = x >= 2;
  const [kmu, k1]: [number, number] = scaled ? _Steed(mu, x) : _Temme(mu, x);
  const kmup: number = mu * xi * kmu - k1;
  const imu: number = xi / (f * kmu - kmup);

  const iv: number = (imu * start) / il;
  const kv: number = _Upward(mu, nl, x, kmu, k1);
  if (!scaled) return [iv, kv];

  // UNDO THE SCALING IN HALVES, SO I STAYS FINITE AS LONG AS IT CAN
  const half: number = Math.exp(x / 2);
  return [iv * half * half, kv / half / half];
}

/**
 * Carry `K` by upward recurrence from orders `mu` and `mu + 1` to `mu + nl`.
 *
 * The upward recurrence is stable for `K`.
 *
 * @param mu Order of `kmu`.
 * @param nl Number of steps.
 * @param x Argument, positive.
 * @param kmu `K_mu(x)`.
 * @param k1 `K_(mu+1)(x)`.
 * @returns `K_(mu+nl)(x)`, scaled as `kmu` and `k1` are.
 */
function _Upward(
  mu: number,
  nl: number,
  x: number,
  kmu: number,
  k1: number,
): number {
  const xi2: number = 2 / x;
  return _Recurrence(
    kmu,
    k1,
    nl,
    (i: number, current: number, previous: number): number =>
      (mu + i) * xi2 * current + previous,
  );
}

/**
 * Evaluate `K_mu(x)` and `K_(mu+1)(x)` by Temme's series.
 *
 * @param mu Order in `[-1/2, 1/2]`.
 * @param x Argument in `(0, 2)`.
 * @returns `[K_mu(x), K_(mu+1)(x)]`.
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
  let ff: number = fact * (gam1 * Math.cosh(e) + gam2 * fact2 * d);
  const exp: number = Math.exp(e);
  let p: number = (0.5 * exp) / gampl;
  let q: number = 0.5 / (exp * gammi);
  const square: number = half * half;

  let c: number = 1;
  let sum: number = ff;
  let sum1: number = p;
  for (let i: number = 1; i < MathUtil.MAX_ITERATIONS; ++i) {
    ff = (i * ff + p + q) / (i * i - mu2);
    c *= square / i;
    p /= i - mu;
    q /= i + mu;
    const delta: number = c * ff;
    sum += delta;
    sum1 += c * (p - i * ff);
    if (Math.abs(delta) < Math.abs(sum) * EPSILON) break;
  }
  return [sum, (sum1 * 2) / x];
}

/**
 * Evaluate `e^x K_mu(x)` and `e^x K_(mu+1)(x)` by Steed's continued fraction.
 *
 * @param mu Order in `[-1/2, 1/2]`.
 * @param x Argument, at least `2`.
 * @returns `[e^x K_mu(x), e^x K_(mu+1)(x)]`.
 */
function _Steed(mu: number, x: number): [number, number] {
  let b: number = 2 * (1 + x);
  let d: number = 1 / b;
  let h: number = d;
  let delh: number = d;
  let q1: number = 0;
  let q2: number = 1;
  const a1: number = 0.25 - mu * mu;
  let q: number = a1;
  let c: number = a1;
  let a: number = -a1;
  let s: number = 1 + q * delh;
  for (let i: number = 2; i < MathUtil.MAX_ITERATIONS; ++i) {
    a -= 2 * (i - 1);
    c = (-a * c) / i;
    const next: number = (q1 - b * q2) / a;
    q1 = q2;
    q2 = next;
    q += c * next;
    b += 2;
    d = 1 / (b + a * d);
    delh = (b * d - 1) * delh;
    h += delh;
    const dels: number = q * delh;
    s += dels;
    if (Math.abs(dels / s) < EPSILON) break;
  }
  const kmu: number = Math.sqrt(Math.PI / (2 * x)) / s;
  return [kmu, (kmu * (mu + x + 0.5 - a1 * h)) / x];
}

/**
 * Relative change below which a series or continued fraction stops.
 */
const EPSILON: number = 1e-16;
/**
 * Smallest starting value of the continued fraction for `I'_v / I_v`.
 */
const TINY: number = 1e-300;
/**
 * Magnitude above which the downward recurrence scales its terms down.
 */
const RESCALE: number = 1e250;
/**
 * Argument from which `I_v` overflows and `K_v` underflows for `v² < x`.
 */
const OVERFLOW_LIMIT: number = 1000;
