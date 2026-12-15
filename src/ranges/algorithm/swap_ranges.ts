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
 * Swap each element of `range1` with its counterpart in `range2`.
 *
 * `range2` must hold at least as many elements as `range1` and must not overlap
 * it. C++20 `std::ranges::swap_ranges` swaps only as many elements as the
 * shorter range holds and returns the ends in both ranges.
 *
 * @param range1 First range.
 * @param range2 Second range.
 * @returns The end of the swapped elements in `range2`.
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
