//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/rotate";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Rotate `range` so that the element at `middle` becomes the first.
 *
 * `middle` must be a position in `range`, its end included.
 * `std::ranges::rotate` also returns the end of the range.
 *
 * @param range Range to rotate.
 * @param middle Position of the element to move to the front.
 * @returns New position of the element originally first, or the end of `range`
 * when `middle` is its start.
 */
export function rotate<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  middle: IForwardContainer.IteratorType<Range>,
): IForwardContainer.IteratorType<Range> {
  return base.rotate(begin(range), middle, end(range));
}
