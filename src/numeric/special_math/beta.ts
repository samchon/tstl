//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { MathUtil } from "../../internal/numeric/MathUtil";
import { _Log_gamma } from "../../internal/numeric/_Log_gamma";
import { _Subnormal_loss } from "../../internal/numeric/_Subnormal_loss";
import { tgamma } from "./tgamma";

/**
 * Evaluate the beta function `B(x, y)`.
 *
 * Computes `tgamma(x) * tgamma(y) / tgamma(x + y)`. Where a gamma value or the
 * quotient overflows or vanishes, or where subnormal gamma values or partial
 * products would lose more precision than logarithms, the result is
 * `±exp(lgamma(x) + lgamma(y) - lgamma(x + y))` instead, with the signs of the
 * gamma values. Where `|a| <= 1000` for one argument `a` and the other
 * argument `z` is at least `1e5` and at least `1e5 |a|`, it is `Γ(a) z^-a`
 * times the asymptotic series of `z^a Γ(z) / Γ(z + a)` instead, as
 * `lgamma(z) - lgamma(z + a)` would cancel.
 *
 * Outside `x > 0, y > 0`, where C++ reports a domain error, the result is the
 * analytic continuation. A zero argument gives `±Infinity`, with the sign of
 * that zero, unless the other argument is `NaN`, infinite or a nonpositive
 * integer, which gives `NaN`. A nonpositive integer `x + y` gives `0` when
 * neither argument is a nonpositive integer. A negative integer argument gives
 * `NaN`.
 *
 * An infinite argument gives `NaN`, where C++ defines the special functions at
 * infinity and the limit for positive arguments is `0`.
 *
 * @param x First argument.
 * @param y Second argument.
 * @see https://en.wikipedia.org/wiki/Beta_function
 * @see https://dlmf.nist.gov/5.12.E1
 */
export function beta(x: number, y: number): number {
  const gx: number = tgamma(x);
  const gy: number = tgamma(y);
  const gs: number = tgamma(x + y);
  const product: number = gx * gy;
  const direct: number = product / gs;
  const loss: number = _Subnormal_loss(direct, [gx, gy, product, gs]);
  // THE LOGARITHMS BELOW LOSE ABOUT THEIR MAGNITUDE IN UNITS IN THE LAST PLACE
  const logarithmic: number =
    MathUtil.ULP *
    (Math.abs(Math.log(Math.abs(gx))) +
      Math.abs(Math.log(Math.abs(gy))) +
      Math.abs(Math.log(Math.abs(gs))));
  if (loss < Infinity && loss <= logarithmic) return direct;
  // B(x, y) ~ 1/x AS x -> 0
  else if (x === 0) return _Regular(y) ? 1 / x : NaN;
  else if (y === 0) return _Regular(x) ? 1 / y : NaN;
  // AT A POLE OF Γ(x) OR Γ(y), THE LIMIT HAS NO SINGLE SIGN, OR NONE AT ALL
  // WHERE Γ(x + y) HAS A POLE TOO. AN INFINITE OR NaN ARGUMENT ENDS HERE
  else if (!(_Regular(x) && _Regular(y))) return NaN;
  // 1 / Γ(x + y) VANISHES AT THE POLES OF Γ(x + y)
  else if (!_Regular(x + y)) return 0;
  else if (_Dominant(y, x)) return _Asymptotic(x, y);
  else if (_Dominant(x, y)) return _Asymptotic(y, x);

  const [lx, sx]: [number, number] = _Log_gamma(x);
  const [ly, sy]: [number, number] = _Log_gamma(y);
  const [ls, ss]: [number, number] = _Log_gamma(x + y);
  return sx * sy * ss * Math.exp(lx + ly - ls);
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
 * Test whether `big` dwarfs `small` enough for {@link _Asymptotic}.
 *
 * @param big Argument that must be large and positive.
 * @param small Other argument.
 */
function _Dominant(big: number, small: number): boolean {
  return (
    Math.abs(small) <= ASYMPTOTIC_SMALL &&
    big >= ASYMPTOTIC_RATIO * Math.max(1, Math.abs(small))
  );
}

/**
 * Evaluate `B(a, z) = Γ(a) Γ(z) / Γ(z + a)` for `z` that dwarfs `a`.
 *
 * Takes `ln Γ(z + a) - ln Γ(z)` from its asymptotic series
 * `a ln z + a(a - 1) / 2z - a(a - 1)(2a - 1) / 12z² + a²(a - 1)² / 12z³`,
 * where `lgamma(z) - lgamma(z + a)` would cancel.
 *
 * @param a Small argument, finite and not a nonpositive integer.
 * @param z Large argument.
 * @see https://dlmf.nist.gov/5.11.E8
 */
function _Asymptotic(a: number, z: number): number {
  const [log, sign]: [number, number] = _Log_gamma(a);
  const b: number = a * (a - 1);
  const shift: number =
    a * Math.log(z) +
    b / (2 * z) -
    (b * (2 * a - 1)) / (12 * z * z) +
    (b * b) / (12 * z * z * z);
  return sign * Math.exp(log - shift);
}

/**
 * Largest magnitude of the small argument of {@link _Asymptotic}.
 */
const ASYMPTOTIC_SMALL: number = 1000;

/**
 * Least ratio of the large argument of {@link _Asymptotic} to the small one.
 *
 * The first omitted term of the series is then below `1e-20` times `|a|`.
 */
const ASYMPTOTIC_RATIO: number = 1e5;
