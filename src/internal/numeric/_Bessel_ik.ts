//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { _Temme_gamma } from "./_Temme_gamma";

/**
 * Evaluate the modified Bessel functions `I_v(x)` and `K_v(x)` together.
 *
 * The order splits into `v = mu + nl` with `|mu| <= 1/2`. A continued fraction
 * (Lentz's method) gives `I'_v / I_v`, and downward recurrence carries it to
 * `mu`. `K_mu` and `K_(mu+1)` come from Temme's series when `x < 2` and from
 * Steed's continued fraction otherwise, scaled by `e^x` there so neither
 * function overflows early; the Wronskian normalizes `I`, and upward
 * recurrence, which is stable for `K`, returns to `v`.
 *
 * @param v Nonnegative order.
 * @param x Positive argument.
 * @returns `[I_v(x), K_v(x)]`.
 *
 * @reference N. M. Temme, "On the numerical evaluation of the modified
 * Bessel function of the third kind", Journal of Computational Physics 19
 * (1975), pp. 324-337.
 * @reference I. J. Thompson and A. R. Barnett, "Modified Bessel functions
 * I_v(z) and K_v(z) of real order and complex argument, to selected
 * accuracy", Computer Physics Communications 47 (1987), pp. 245-257.
 */
export function _Bessel_ik(v: number, x: number): [number, number] {
  const nl: number = Math.floor(v + 0.5);
  const mu: number = v - nl;
  const xi: number = 1 / x;
  const xi2: number = 2 * xi;

  // CONTINUED FRACTION FOR I'_v / I_v
  let h: number = Math.max(v * xi, TINY);
  let b: number = xi2 * v;
  let d: number = 0;
  let c: number = h;
  for (let i: number = 0; i < MAX_ITERATIONS; ++i) {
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
  let [kmu, k1] = scaled ? _Steed(mu, x) : _Temme(mu, x);
  const kmup: number = mu * xi * kmu - k1;
  const imu: number = xi / (f * kmu - kmup);

  // UPWARD RECURRENCE OF K FROM mu TO v
  for (let i: number = 1; i <= nl; ++i) {
    const next: number = (mu + i) * xi2 * k1 + kmu;
    kmu = k1;
    k1 = next;
  }

  const iv: number = (imu * start) / il;
  if (!scaled) return [iv, kmu];

  // UNDO THE SCALING IN HALVES, SO I STAYS FINITE AS LONG AS IT CAN
  const half: number = Math.exp(x / 2);
  return [iv * half * half, kmu / half / half];
}

/**
 * Temme's series for `K_mu(x)` and `K_(mu+1)(x)`, `|mu| <= 1/2`, `x < 2`.
 */
function _Temme(mu: number, x: number): [number, number] {
  const [gam1, gam2, gampl, gammi] = _Temme_gamma(mu);
  const mu2: number = mu * mu;
  const half: number = 0.5 * x;
  const pimu: number = Math.PI * mu;
  const fact: number = Math.abs(pimu) < EPSILON ? 1 : pimu / Math.sin(pimu);
  const d: number = -Math.log(half);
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
  for (let i: number = 1; i < MAX_ITERATIONS; ++i) {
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
 * Steed's continued fraction for `e^x K_mu(x)` and `e^x K_(mu+1)(x)`,
 * `x >= 2`.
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
  for (let i: number = 2; i < MAX_ITERATIONS; ++i) {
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

const EPSILON: number = 1e-16;
const TINY: number = 1e-300;
const RESCALE: number = 1e250;
const MAX_ITERATIONS: number = 1_000_000;
