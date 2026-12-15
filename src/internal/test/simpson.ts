/**
 * Integrate a smooth function by the composite Simpson rule.
 *
 * Suites use it as an independent reference for integrals that the library
 * evaluates by other means. The error falls with the fourth power of the
 * step.
 *
 * @param integrand Function to integrate, smooth on the interval.
 * @param first Lower bound.
 * @param last Upper bound.
 * @param intervals Even number of subintervals.
 * @returns The approximate integral from `first` to `last`.
 */
export function simpson(
  integrand: (x: number) => number,
  first: number,
  last: number,
  intervals: number = 2000,
): number {
  const step: number = (last - first) / intervals;
  let sum: number = integrand(first) + integrand(last);
  for (let i: number = 1; i < intervals; ++i)
    sum += (i % 2 === 1 ? 4 : 2) * integrand(first + i * step);
  return (sum * step) / 3;
}
