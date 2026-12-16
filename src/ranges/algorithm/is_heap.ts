//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/is_heap";
import { less } from "../../functional/less";
import { Comparator } from "../../internal/functional/Comparator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IRandomAccessContainer } from "../container/IRandomAccessContainer";

/**
 * Test whether `range` is a heap under `comp`.
 *
 * With the default {@link less}, the heap is a max-heap.
 *
 * @param range Range to test.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 */
export function is_heap<Range extends Array<any> | IRandomAccessContainer<any>>(
  range: Range,
  comp: Comparator<IRandomAccessContainer.ValueType<Range>> = less,
): boolean {
  return base.is_heap(begin(range), end(range), comp);
}
