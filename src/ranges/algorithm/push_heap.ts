//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/push_heap";
import { less } from "../../functional/less";
import { Comparator } from "../../internal/functional/Comparator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IRandomAccessContainer } from "../container/IRandomAccessContainer";

/**
 * Insert the last element of `range` into the heap formed by the others.
 *
 * The range must be nonempty, and all but its last element must form a heap
 * under `comp`. Afterwards, `range` is a heap. `std::ranges::push_heap`
 * returns the end of the range.
 *
 * Performs `O(log N)` comparisons, where N is the length of `range`.
 *
 * @param range Range whose last element to insert.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 */
export function push_heap<
  Range extends Array<any> | IRandomAccessContainer<any>,
>(
  range: Range,
  comp: Comparator<IRandomAccessContainer.ValueType<Range>> = less,
): void {
  return base.push_heap(begin(range), end(range), comp);
}
