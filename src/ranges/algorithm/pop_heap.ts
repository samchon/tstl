//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/pop_heap";
import { less } from "../../functional/less";
import { Comparator } from "../../internal/functional/Comparator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IRandomAccessContainer } from "../container/IRandomAccessContainer";

/**
 * Move the first element of the heap `range` to its last position.
 *
 * The range must be a nonempty heap under `comp`. Afterwards, all but its last
 * element form a heap. `std::ranges::pop_heap` returns the end of the range.
 *
 * Performs `O(log N)` comparisons, where N is the length of `range`.
 *
 * @param range Heap to pop from.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 */
export function pop_heap<
  Range extends Array<any> | IRandomAccessContainer<any>,
>(
  range: Range,
  comp: Comparator<IRandomAccessContainer.ValueType<Range>> = less,
): void {
  return base.pop_heap(begin(range), end(range), comp);
}
