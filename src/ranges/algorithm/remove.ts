//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/remove";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Compact elements that are unequal to `val` in place, preserving their order.
 * Erase the trailing range separately if the container should shrink.
 *
 * @param range Range modified in place.
 * @param val Value to exclude.
 *
 * @returns The new logical end of the retained elements.
 */
export function remove<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  val: IForwardContainer.ValueType<Range>,
): IForwardContainer.IteratorType<Range> {
  return base.remove(begin(range), end(range), val);
}
