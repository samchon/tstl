/**
 * Type a callback that returns a truthy or falsy value as a predicate.
 *
 * An untyped JavaScript caller can pass such a callback. The suites use it to
 * pin how each decision reads a result other than `true` or `false`.
 *
 * @param callback Callback returning any value.
 * @returns The same callback, typed as a predicate.
 */
export function truthy<Args extends unknown[]>(
  callback: (...args: Args) => unknown,
): (...args: Args) => boolean {
  // THE DECLARATIONS ADMIT ONLY BOOLEANS, WHICH AN UNTYPED CALLER BYPASSES
  return callback as (...args: Args) => boolean;
}
