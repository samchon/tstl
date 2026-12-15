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
 * Move the root of a nonempty heap to the last position and restore heap order
 * in the remaining prefix.
 *
 * @param range Input range.
 * @param comp Strict ordering predicate. Return `true` when the first argument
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
