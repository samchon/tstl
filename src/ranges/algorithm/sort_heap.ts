//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/sort_heap";
import { less } from "../../functional/less";
import { Comparator } from "../../internal/functional/Comparator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IRandomAccessContainer } from "../container/IRandomAccessContainer";

/**
 * Sort the heap `range` in place.
 *
 * The range must be a heap under `comp`. Equivalent elements may change their
 * relative order. `std::ranges::sort_heap` returns the end of the range.
 *
 * Performs `O(N log N)` comparisons, where N is the length of `range`.
 *
 * @param range Heap to sort.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 */
export function sort_heap<
  Range extends Array<any> | IRandomAccessContainer<any>,
>(
  range: Range,
  comp: Comparator<IRandomAccessContainer.ValueType<Range>> = less,
): void {
  return base.sort_heap(begin(range), end(range), comp);
}
