//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { _Log_gamma } from "../../internal/numeric/_Log_gamma";
import { _Normal } from "../../internal/numeric/_Normal";
import { tgamma } from "./tgamma";

/**
 * Evaluate the beta function `B(x, y)`.
 *
 * Computes `tgamma(x) * tgamma(y) / tgamma(x + y)`. Where a gamma value or the
 * quotient is not a normal number, the result is
 * `±exp(lgamma(x) + lgamma(y) - lgamma(x + y))` instead, with the signs of the
 * gamma values, so it overflows or underflows only where `B(x, y)` does.
 *
 * Outside `x > 0, y > 0`, where C++ reports a domain error, the result is the
 * analytic continuation. A zero argument gives `±Infinity`, with the sign of
 * that zero. A nonpositive integer `x + y` gives `0` when neither argument is
 * a nonpositive integer. A negative integer argument gives `NaN`.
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
  const direct: number = (gx * gy) / gs;
  if (_Normal(gx) && _Normal(gy) && _Normal(gs) && _Normal(direct))
    return direct;
  // B(x, y) ~ 1/x AS x -> 0
  else if (x === 0) return _Regular(y) ? 1 / x : NaN;
  else if (y === 0) return _Regular(x) ? 1 / y : NaN;
  // AT A POLE OF Γ(x) OR Γ(y), THE LIMIT HAS NO SINGLE SIGN, OR NONE AT ALL
  // WHERE Γ(x + y) HAS A POLE TOO. AN INFINITE OR NaN ARGUMENT ENDS HERE
  else if (!(_Regular(x) && _Regular(y))) return NaN;
  // 1 / Γ(x + y) VANISHES AT THE POLES OF Γ(x + y)
  else if (!_Regular(x + y)) return 0;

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
