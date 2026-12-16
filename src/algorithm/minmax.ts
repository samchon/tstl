//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { less } from "../functional/less";
import { Comparator } from "../internal/functional/Comparator";
import { Pair } from "../utility/Pair";

/**
 * Find the smallest and the greatest elements of `items` under `comp`.
 *
 * Performs `2 * (N - 1)` comparisons, where N is the length of `items`.
 * `std::minmax` performs at most `3 * N / 2`.
 *
 * Among equal greatest elements, returns the leftmost; `std::minmax` returns
 * the rightmost.
 *
 * @param items Values to compare, at least one.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 * @returns Leftmost smallest element and leftmost greatest element.
 */
export function minmax<T>(items: T[], comp: Comparator<T> = less): Pair<T, T> {
  let minimum: T = items[0];
  let maximum: T = items[0];

  for (let i: number = 1; i < items.length; ++i) {
    if (comp(items[i], minimum)) minimum = items[i];
    if (comp(maximum, items[i])) maximum = items[i];
  }
  return new Pair(minimum, maximum);
}
