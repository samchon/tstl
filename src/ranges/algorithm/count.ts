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
 * Count the elements equal to `val`.
 *
 * @param range Input range.
 * @param val The value to count.
 *
 * @returns The number of matching elements.
 */
export function count<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  val: IForwardContainer.ValueType<Range>,
): number {
  return base.count(begin(range), end(range), val);
}
