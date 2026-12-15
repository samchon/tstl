//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/fill_n";
import { begin } from "../../iterator/begin";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Assign the same value to the first `n` positions.
 *
 * @param range Range modified in place.
 * @param n Number of elements to fill.
 * @param value Value to assign to each element.
 *
 * @returns The iterator immediately after the last position filled.
 */
export function fill_n<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  n: number,
  value: IForwardContainer.ValueType<Range>,
): IForwardContainer.IteratorType<Range> {
  return base.fill_n(begin(range), n, value);
}
