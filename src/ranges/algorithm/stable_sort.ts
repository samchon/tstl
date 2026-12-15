//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/stable_sort";
import { less } from "../../functional/less";
import { Comparator } from "../../internal/functional/Comparator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";
import { IRandomAccessContainer } from "../container/IRandomAccessContainer";

/**
 * Sort `range` in place, keeping the order of equivalent elements.
 *
 * `std::ranges::stable_sort` returns the end of the range.
 *
 * Performs `O(N log N)` comparisons with `O(N)` extra storage, where N is the
 * length of `range`.
 *
 * @param range Range to sort.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 */
export function stable_sort<
  Range extends Array<any> | IRandomAccessContainer<any>,
>(
  range: Range,
  comp: Comparator<IForwardContainer.ValueType<Range>> = less,
): void {
  return base.stable_sort(begin(range), end(range), comp);
}
