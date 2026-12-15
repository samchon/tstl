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
 * Remove the elements of `range` equal to `val`.
 *
 * Elements compare with {@link equal_to}. The kept elements move to the front
 * in their original order. The elements from the returned position to the end
 * of `range` keep their former values, which C++ leaves unspecified. `range`
 * keeps its size; erase from the returned position to its end to shrink it.
 * `std::ranges::remove` also returns the end of the range.
 *
 * @param range Range to remove from.
 * @param val Value of the elements to remove.
 * @returns End of the kept elements.
 */
export function remove<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  val: IForwardContainer.ValueType<Range>,
): IForwardContainer.IteratorType<Range> {
  return base.remove(begin(range), end(range), val);
}
