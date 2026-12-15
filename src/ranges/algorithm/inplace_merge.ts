//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/inplace_merge";
import { less } from "../../functional/less";
import { Comparator } from "../../internal/functional/Comparator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IBidirectionalContainer } from "../container/IBidirectionalContainer";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Stably merge two consecutive sorted ranges in place. `middle` separates the
 * input ranges.
 *
 * @param range Sorted input range.
 * @param middle Start of the second sorted range.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 */
export function inplace_merge<
  Range extends Array<any> | IBidirectionalContainer<any, any>,
>(
  range: Range,
  middle: IBidirectionalContainer.IteratorType<Range>,
  comp: Comparator<IForwardContainer.ValueType<Range>> = less,
): void {
  // BEGIN() AND END() TYPE THE RANGE AS A FORWARD CONTAINER
  const position: IForwardContainer.IteratorType<Range> =
    middle as IForwardContainer.IteratorType<Range>;
  return base.inplace_merge(begin(range), position, end(range), comp);
}
