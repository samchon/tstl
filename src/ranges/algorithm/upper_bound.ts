//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/upper_bound";
import { less } from "../../functional/less";
import { Comparator } from "../../internal/functional/Comparator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Find the first element of the sorted `range` after `val`.
 *
 * The range must be partitioned by `!comp(val, element)`, which a range sorted
 * under `comp` is. Performs O(log N) comparisons, where N is the length of the
 * range.
 *
 * @param range Sorted range to search.
 * @param val Value to bound.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 * @returns The first element `e` with `comp(val, e)`, or the end of `range`
 * when none exists.
 */
export function upper_bound<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  val: IForwardContainer.ValueType<Range>,
  comp: Comparator<IForwardContainer.ValueType<Range>> = less,
): IForwardContainer.IteratorType<Range> {
  return base.upper_bound(begin(range), end(range), val, comp);
}
