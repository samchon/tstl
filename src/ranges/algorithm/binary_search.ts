//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/binary_search";
import { less } from "../../functional/less";
import { Comparator } from "../../internal/functional/Comparator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Test whether a sorted range contains an element equivalent to `val`.
 *
 * `range` must be partitioned by `comp(element, val)` and by
 * `!comp(val, element)`, as a range sorted under `comp` is.
 *
 * Performs `O(log N)` comparisons, where N is the length of `range`. Moves an
 * iterator that is not random-access `O(N)` times.
 *
 * @param range Sorted range to search.
 * @param val Value to search for.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 */
export function binary_search<
  Range extends Array<any> | IForwardContainer<any>,
>(
  range: Range,
  val: IForwardContainer.ValueType<Range>,
  comp: Comparator<IForwardContainer.ValueType<Range>> = less,
): boolean {
  return base.binary_search(begin(range), end(range), val, comp);
}
