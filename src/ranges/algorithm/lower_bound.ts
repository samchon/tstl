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
 * Find the first position where the sorted range's elements do not precede
 * `val`.
 *
 * @param range Sorted input range.
 * @param val Value to look for.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 *
 * @returns The lower bound, or the end of the range.
 */
export function lower_bound<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  val: IForwardContainer.ValueType<Range>,
  comp: Comparator<IForwardContainer.ValueType<Range>> = less,
): IForwardContainer.IteratorType<Range> {
  return base.lower_bound(begin(range), end(range), val, comp);
}
