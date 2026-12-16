//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/is_heap_until";
import { less } from "../../functional/less";
import { Comparator } from "../../internal/functional/Comparator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IRandomAccessContainer } from "../container/IRandomAccessContainer";

/**
 * Find the end of the longest prefix of `range` that is a heap.
 *
 * With the default {@link less}, the heap is a max-heap.
 *
 * @param range Range to test.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 * @returns End of the longest heap prefix, which is the end of `range` when the
 * whole range is a heap.
 */
export function is_heap_until<
  Range extends Array<any> | IRandomAccessContainer<any>,
>(
  range: Range,
  comp: Comparator<IRandomAccessContainer.ValueType<Range>> = less,
): IRandomAccessContainer.IteratorType<Range> {
  return base.is_heap_until(begin(range), end(range), comp);
}
