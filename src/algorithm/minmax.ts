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
 * Find the first minimum and first maximum in a nonempty array under `comp`.
 *
 * @param items Items to search through.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 *
 * @returns A {@link Pair} of minimum & maximum values.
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
