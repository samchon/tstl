//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/lower_bound";
import { less } from "../../functional/less";
import { Comparator } from "../../internal/functional/Comparator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Find the first element of a sorted range that does not precede `val`.
 *
 * `range` must be partitioned by `comp(element, val)`, as a range sorted under
 * `comp` is.
 *
 * Performs `O(log N)` comparisons, where N is the length of `range`. Moves an
 * iterator that is not random-access `O(N)` times.
 *
 * @param range Sorted range to search.
 * @param val Value to search for.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 * @returns Position of that element, or the end of `range` when every element
 * precedes `val`.
 */
export function lower_bound<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  val: IForwardContainer.ValueType<Range>,
  comp: Comparator<IForwardContainer.ValueType<Range>> = less,
): IForwardContainer.IteratorType<Range> {
  return base.lower_bound(begin(range), end(range), val, comp);
}
