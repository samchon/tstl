//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/fill";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Assign the same value to every element in the range.
 *
 * @param range Range modified in place.
 * @param value Value to assign to each element.
 */
export function fill<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  value: IForwardContainer.ValueType<Range>,
): void {
  return base.fill(begin(range), end(range), value);
}
