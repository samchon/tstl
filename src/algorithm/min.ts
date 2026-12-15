//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { less } from "../functional/less";
import { Comparator } from "../internal/functional/Comparator";

/**
 * Find the first minimum in a nonempty array under `comp`.
 *
 * @param items Items to search through.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 *
 * @returns The minimum value.
 */
export function min<T>(items: T[], comp: Comparator<T> = less): T {
  let minimum: T = items[0];

  for (let i: number = 1; i < items.length; ++i)
    if (comp(items[i], minimum)) minimum = items[i];

  return minimum;
}
