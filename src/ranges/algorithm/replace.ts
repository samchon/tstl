//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/replace";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Replace every element equal to `old_val` with `new_val` in place.
 *
 * @param range Range modified in place.
 * @param old_val Value to replace.
 * @param new_val Replacement value.
 */
export function replace<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  old_val: IForwardContainer.ValueType<Range>,
  new_val: IForwardContainer.ValueType<Range>,
): void {
  return base.replace(begin(range), end(range), old_val, new_val);
}
