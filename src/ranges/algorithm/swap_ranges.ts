//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import { iter_swap } from "../../algorithm/iter_swap";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Swap each element of `range1` with its counterpart in `range2`.
 *
 * Stops at the end of the shorter range. The ranges must not overlap.
 * `std::ranges::swap_ranges` also returns the end of the swapped elements in
 * `range1`.
 *
 * @param range1 First range.
 * @param range2 Second range.
 * @returns End of the swapped elements in `range2`.
 */
export function swap_ranges<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends IForwardContainer.SimilarType<Range1>,
>(range1: Range1, range2: Range2): IForwardContainer.IteratorType<Range2> {
  // VIEW THE SECOND RANGE BY THE VALUE TYPE IT SHARES WITH THE FIRST, AND
  // RETURN ITS OWN TYPE, WHICH THE ADVANCED ITERATOR KEEPS
  type Iterator1 = IForwardContainer.IteratorType<Range1>;
  type Iterator2 = IForwardIterator<IForwardContainer.ValueType<Range1>>;

  let first1: Iterator1 = begin(range1);
  let first2: Iterator2 = begin(range2);
  const last1: Iterator1 = end(range1);
  const last2: Iterator2 = end(range2);

  while (!first1.equals(last1) && !first2.equals(last2)) {
    iter_swap<Iterator1, Iterator2>(first1, first2);
    first1 = first1.next();
    first2 = first2.next();
  }
  return first2 as IForwardContainer.IteratorType<Range2>;
}
