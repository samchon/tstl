//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/find";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Find the first element of `range` equal to `val`.
 *
 * Elements compare with {@link equal_to}.
 *
 * @param range Range to search.
 * @param val Value to search for.
 * @returns Position of the first match, or the end of `range` when none exists.
 */
export function find<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  val: IForwardContainer.ValueType<Range>,
): IForwardContainer.IteratorType<Range> {
  return base.find(begin(range), end(range), val);
}
