/**
 * Power series of the Bessel functions `J_v` and `I_v` at a small argument.
 *
 * Suites use it as an independent reference far below the range of double
 * precision: the series is split into the logarithm of its leading term
 * `(x/2)^v / v!` and the sum of the terms relative to it.
 *
 * @param v Nonnegative integer order.
 * @param x Positive argument.
 * @param sign `-1` for `J_v`, `1` for `I_v`.
 * @returns `[log((x/2)^v / v!), sum]`; the function is `exp(log) * sum`.
 */
export function bessel_series(
  v: number,
  x: number,
  sign: -1 | 1,
): [number, number] {
  let log_factorial: number = 0;
  for (let i: number = 2; i <= v; ++i) log_factorial += Math.log(i);

  let term: number = 1;
  let sum: number = 1;
  for (let k: number = 1; k < 30; ++k) {
    term *= (sign * x * x) / (4 * k * (v + k));
    sum += term;
  }
  return [v * Math.log(x / 2) - log_factorial, sum];
}
