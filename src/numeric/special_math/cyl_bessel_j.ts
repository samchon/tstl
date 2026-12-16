//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";
import { BesselSeries } from "../../internal/numeric/BesselSeries";
import { MathUtil } from "../../internal/numeric/MathUtil";
import { _Bessel_jy } from "../../internal/numeric/_Bessel_jy";

/**
 * Evaluate the cylindrical Bessel function of the first kind `J_n(x)`.
 *
 * A negative integer `n` uses `J_n = (-1)^n J_(-n)`, and a negative
 * fractional one `J_n = cos(nπ) J_(-n) + sin(nπ) Y_(-n)`. A negative `x` uses
 * `J_n(-x) = (-1)^n J_n(x)`, which requires an integer `n`, except that a
 * zero keeps the sign it has at `-x` for `|n| < 637.6332191019412` where
 * `(|x|/2)^(|n| + 200)` is finite; C++ reports a domain error for every
 * `x < 0`. At `x = 0` the result is `1` for `n = 0`, and TSTL throws for
 * any other `n`, where C++ returns `0` for `n > 0` and `NaN` for a `NaN`
 * order.
 *
 * The result is `NaN` for an infinite `n` or `x` and for `|x| >= 1e15`, except
 * that a non-integer `-142.21514253470363 < n < -100` gives `Infinity` of the
 * sign `(-1)^floor(-n)` for `x >= 1e15`, `Infinity` included, as for
 * `cyl_bessel_j(-120.3, Infinity)`. It is also `NaN` when the evaluation would
 * take more than `1e6` recurrence steps: for `|n| >= 1e6 + 1/2` when
 * `|x| < 2`, and for `|n| - |x| >= 1e6 - 1/2` otherwise. Where `|x| >= 1`,
 * except where `|x| >= 1000` and `n² < |x| / 4`, the result comes through a
 * continued fraction, so its error grows with `|x|`, to about `1e-7` of the
 * amplitude `√(J_n² + Y_n²)` at `|x| = 1e5`. The fraction stops after `1e6`
 * terms, so such a result is wrong once `|x| - |n|` exceeds about `1e6`:
 * `cyl_bessel_j(553, 1.2e6)` is `-4.63e-4`, where `J_553(1.2e6)` is
 * `-6.45e-4`. C++ leaves `n >= 128` implementation-defined.
 *
 * At a negative non-integer `n > -738.6332191019412`, where the evaluation
 * gives `0` or `NaN` at `x < 1`, or `Y_(-n)` comes out as `0`, the result is
 * the sum of the first two terms of the power series. The evaluation fails so
 * at a subnormal `x`, at a half-integer `n` below about
 * `x = max(|n|, 1) * 1.1e-308`, and at other orders where `Y_(-n)` overflows
 * by far, up to about `x = 3e-206`. The sum is `±Infinity` where the first
 * term `(x/2)^n / Γ(n + 1)` overflows, or where `x / 2` rounds to `0`:
 * `cyl_bessel_j(-0.5, 1e-310)` is `7.98e154`, and
 * `cyl_bessel_j(-0.5, 5e-324)` is `Infinity`.
 *
 * C++ returns `NaN` for every `NaN` argument. TSTL throws for a `NaN` `n` with
 * `x < 0`.
 *
 * @param n Order.
 * @param x Argument.
 * @throws {@link InvalidArgument} when `x < 0` and `n` is neither an integer
 * nor infinite, or when `x = 0` and `n` is not `0`.
 * @see https://dlmf.nist.gov/10.2.E2
 * @see https://en.wikipedia.org/wiki/Bessel_function#Bessel_functions_of_the_first_kind:_J.CE.B1
 * @see https://dlmf.nist.gov/10.4.E1
 * @see https://dlmf.nist.gov/10.2.E3
 */
export function cyl_bessel_j(n: number, x: number): number {
  // VALIDATION
  if (x < 0 && Math.floor(n) !== n)
    throw new InvalidArgument(
      `Error on std.cyl_bessel_j(): n must be integer when x is negative -> (n = ${n}, x = ${x}).`,
    );
  else if (x === 0 && n !== 0)
    throw new InvalidArgument(
      `Error on std.cyl_bessel_j(): n must be zero when x is zero -> (n = ${n}, x = ${x}).`,
    );

  // COMPUTATION
  if (x === 0) return 1;
  else if (
    x >= MathUtil.BESSEL_LIMIT &&
    n > -MathUtil.LANCZOS_OVERFLOW &&
    n < -100 &&
    !Number.isInteger(n)
  )
    // THE TERMS (-1)^k (x/2)^(n + 2k) / (k! Γ(n + k + 1)), k = 0 .. 100, OF
    // THE POWER SERIES SHARE THE SIGN (-1)^floor(-n) WHILE n + 100 < 0, AND
    // THE LAST ONES OVERFLOW
    return _Parity(Math.floor(-n)) * Infinity;
  else if (Math.abs(n) === Infinity || Math.abs(x) === Infinity) return NaN;
  else if (x < 0) {
    // A ZERO KEEPS THE SIGN IT HAS AT -x, WHERE THE POWER SERIES OVER 101
    // TERMS STAYS FINITE
    const value: number = cyl_bessel_j(n, -x);
    return value === 0 && BesselSeries.finite(n, -x)
      ? value
      : _Parity(n) * value;
  } else if (x >= MathUtil.BESSEL_LIMIT) return NaN;
  else if (n >= 0) return _Bessel_jy(n, x)[0];
  else if (Number.isInteger(n)) return _Parity(n) * _Bessel_jy(-n, x)[0];

  // J_(-v) = cos(vπ) J_v - sin(vπ) Y_v
  const [j, y]: [number, number] = _Bessel_jy(-n, x);
  const value: number = MathUtil.cos_pi(n) * j + MathUtil.sin_pi(n) * y;
  if (
    (y === 0 || value === 0 || Number.isNaN(value)) &&
    x < BesselSeries.LIMIT &&
    -n < MathUtil.LANCZOS_NAN
  ) {
    // THE EVALUATION ABOVE FAILS WHERE THE FIRST TERM DOMINATES
    return BesselSeries.leading(n, x, -1);
  }
  return value;
}

/**
 * Compute `(-1)^n`.
 *
 * @param n Integer exponent.
 */
function _Parity(n: number): number {
  return n % 2 === 0 ? 1 : -1;
}
