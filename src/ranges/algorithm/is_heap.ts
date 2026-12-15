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
 * Test whether the entire range satisfies heap order under `comp`.
 *
 * @param range Input range.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 *
 * @returns Whether the entire range is a heap.
 */
export function is_heap<Range extends Array<any> | IRandomAccessContainer<any>>(
  range: Range,
  comp: Comparator<IRandomAccessContainer.ValueType<Range>> = less,
): boolean {
  return base.is_heap(begin(range), end(range), comp);
}
