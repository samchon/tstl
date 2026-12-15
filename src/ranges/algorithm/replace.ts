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
 * Replace every element of `range` equal to `old_val` with `new_val`.
 *
 * Elements compare with {@link equal_to}. `std::ranges::replace` returns the
 * end of the range.
 *
 * @param range Range to modify.
 * @param old_val Value of the elements to replace.
 * @param new_val Value to assign.
 */
export function replace<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  old_val: IForwardContainer.ValueType<Range>,
  new_val: IForwardContainer.ValueType<Range>,
): void {
  return base.replace(begin(range), end(range), old_val, new_val);
}
