//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/swap_ranges";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Exchange corresponding elements. The second range must contain at least as
 * many elements as the first.
 *
 * @param range1 First input range.
 * @param range2 Second range, which must contain at least as many elements as
 * the first.
 *
 * @returns The iterator immediately after the last element swapped in the
 * second range.
 */
export function swap_ranges<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends IForwardContainer.SimilarType<Range1>,
>(range1: Range1, range2: Range2): IForwardContainer.IteratorType<Range2> {
  // VIEW THE SECOND RANGE BY THE VALUE TYPE IT SHARES WITH THE FIRST, AND
  // RETURN ITS OWN TYPE, WHICH THE ADVANCED ITERATOR KEEPS
  return base.swap_ranges<
    IForwardContainer.IteratorType<Range1>,
    IForwardIterator<IForwardContainer.ValueType<Range1>>
  >(
    begin(range1),
    end(range1),
    begin(range2),
  ) as IForwardContainer.IteratorType<Range2>;
}
