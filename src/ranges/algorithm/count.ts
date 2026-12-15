//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/count";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Count the elements of `range` equal to `val`.
 *
 * Elements compare with {@link equal_to}.
 *
 * @param range Range to search.
 * @param val Value to count.
 */
export function count<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  val: IForwardContainer.ValueType<Range>,
): number {
  return base.count(begin(range), end(range), val);
}
