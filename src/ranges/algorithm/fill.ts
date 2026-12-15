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
 * Assign `value` to every element of `range`.
 *
 * Returns nothing, where `std::ranges::fill` returns the end of the range.
 *
 * @param range Range to assign.
 * @param value Value to assign.
 */
export function fill<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  value: IForwardContainer.ValueType<Range>,
): void {
  return base.fill(begin(range), end(range), value);
}
