/**
 * Count the steps that a special function iterates.
 *
 * Each series and continued fraction of the special functions tests its
 * convergence with `Math.abs()` once or more per step, so the calls of it bound
 * the steps.
 *
 * @param limit Number of calls to allow.
 * @param evaluate Evaluation to observe.
 * @returns The number of `Math.abs()` calls.
 * @throws `Error` as soon as the calls exceed `limit`.
 */
export function count_steps(limit: number, evaluate: () => void): number {
  const abs: (x: number) => number = Math.abs;
  let count: number = 0;
  Math.abs = (x: number): number => {
    if (++count > limit) throw new Error(`More than ${limit} steps.`);
    return abs(x);
  };
  try {
    evaluate();
  } finally {
    Math.abs = abs;
  }
  return count;
}
