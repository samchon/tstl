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
 * Performs `2(N - 1)` comparisons, where N is the length of `items`.
 * `std::minmax` performs at most `3N / 2`.
 *
 * @param items Values to compare, at least one.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 * @returns The leftmost smallest element and the rightmost greatest element.
 */
export function minmax<T>(items: T[], comp: Comparator<T> = less): Pair<T, T> {
  let minimum: T = items[0];
  let maximum: T = items[0];

  for (let i: number = 1; i < items.length; ++i) {
    if (comp(items[i], minimum)) minimum = items[i];
    if (!comp(items[i], maximum)) maximum = items[i];
  }
  return new Pair(minimum, maximum);
}
