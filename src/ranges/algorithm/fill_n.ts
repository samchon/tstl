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
 * Assign `value` to the first `n` elements of `range`.
 *
 * `range` must hold at least `n` elements. A nonpositive `n` assigns nothing.
 * `std::ranges::fill_n` takes an iterator instead of a range.
 *
 * @param range Range to assign.
 * @param n Number of elements to assign.
 * @param value Value to assign.
 * @returns Position after the last assigned element, or the start of `range`
 * when `n` is not positive.
 */
export function fill_n<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  n: number,
  value: IForwardContainer.ValueType<Range>,
): IForwardContainer.IteratorType<Range> {
  return base.fill_n(begin(range), n, value);
}
