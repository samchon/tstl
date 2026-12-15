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
 * Rotate the range in place so that `middle` becomes its first position in the
 * resulting order.
 *
 * @param range Range modified in place.
 * @param middle Original position of the element that will come first.
 *
 * @returns The new position of the original first element. If the split is at
 * the start or end, the result is the opposite boundary.
 */
export function rotate<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  middle: IForwardContainer.IteratorType<Range>,
): IForwardContainer.IteratorType<Range> {
  return base.rotate(begin(range), middle, end(range));
}
