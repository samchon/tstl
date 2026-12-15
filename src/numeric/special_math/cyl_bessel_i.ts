//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";
import { MathUtil } from "../../internal/numeric/MathUtil";
import { _Bessel_ik } from "../../internal/numeric/_Bessel_ik";

/**
 * Evaluate the modified cylindrical Bessel function of the first kind `I_n(x)`.
 *
 * A negative integer `n` uses `I_n = I_(-n)`, and a negative fractional one
 * `I_n = I_(-n) - (2/π) sin(nπ) K_(-n)`. A negative `x` uses
 * `I_n(-x) = (-1)^n I_n(x)`, which requires an integer `n`; C++ reports a
 * domain error for every `x < 0`. At `x = 0` the result is `1` for `n = 0`,
 * and TSTL throws for any other `n`, where C++ returns `0` for `n > 0` and
 * `NaN` for a `NaN` order.
 *
 * For a finite `x`, the result is `0` for `n = Infinity`, and `NaN` for any
 * other `|n| >= 1e6 + 1/2`. At `x = Number.MIN_VALUE`, a fractional `n` gives
 * `0` or `NaN`. C++ leaves `n >= 128` implementation-defined.
 *
 * C++ returns `NaN` for every `NaN` argument. TSTL throws for a `NaN` `n` with
 * `x < 0` and returns `Infinity` for it with `x = Infinity`, and returns `0`
 * for a `NaN` `x` with `n = Infinity`.
 *
 * @param n Order.
 * @param x Argument.
 * @throws {@link InvalidArgument} when `x < 0` and `n` is neither an integer
 * nor infinite, or when `x = 0` and `n` is not `0`.
 * @see https://en.wikipedia.org/wiki/Bessel_function#Modified_Bessel_functions:_I.CE.B1_.2C_K.CE.B1
 * @see https://dlmf.nist.gov/10.27.E2
 */
export function cyl_bessel_i(n: number, x: number): number {
  // VALIDATION
  if (x < 0 && Math.floor(n) !== n)
    throw new InvalidArgument(
      `Error on std.cyl_bessel_i(): n must be integer when x is negative -> (n = ${n}, x = ${x}).`,
    );
  else if (x === 0 && n !== 0)
    throw new InvalidArgument(
      `Error on std.cyl_bessel_i(): n must be zero when x is zero -> (n = ${n}, x = ${x}).`,
    );

  // COMPUTATION
  if (x === 0) return 1;
  else if (x < 0) return (n % 2 === 0 ? 1 : -1) * cyl_bessel_i(n, -x);
  else if (x === Infinity) return Infinity;
  else if (n === Infinity) return 0;
  else if (n >= 0 || Number.isInteger(n)) return _Bessel_ik(Math.abs(n), x)[0];

  // I_(-v) = I_v + (2/π) sin(vπ) K_v
  const [i, k]: [number, number] = _Bessel_ik(-n, x);
  return i - (2 / Math.PI) * MathUtil.sin_pi(n) * k;
}
