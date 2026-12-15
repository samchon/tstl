//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/equal_range";
import { less } from "../../functional/less";
import { Comparator } from "../../internal/functional/Comparator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { Pair } from "../../utility/Pair";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Find the subrange of a sorted range whose elements are equivalent to `val`.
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
 * @returns The bounds `[first, second)` of the elements equivalent to `val`;
 * they are equal when no such element exists.
 */
export function equal_range<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  val: IForwardContainer.ValueType<Range>,
  comp: Comparator<IForwardContainer.ValueType<Range>> = less,
): Pair<
  IForwardContainer.IteratorType<Range>,
  IForwardContainer.IteratorType<Range>
> {
  return base.equal_range(begin(range), end(range), val, comp);
}
