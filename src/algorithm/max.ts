//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { less } from "../functional/less";
import { Comparator } from "../internal/functional/Comparator";

/**
 * Find the greatest element of `items` under `comp`.
 *
 * @param items Values to compare, at least one.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 * @returns The leftmost of the greatest elements.
 */
export function max<T>(items: T[], comp: Comparator<T> = less): T {
  let maximum: T = items[0];

  for (let i: number = 1; i < items.length; ++i)
    if (comp(maximum, items[i])) maximum = items[i];

  return maximum;
}
