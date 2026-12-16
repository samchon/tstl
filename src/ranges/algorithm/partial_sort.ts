//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/partial_sort";
import { less } from "../../functional/less";
import { Comparator } from "../../internal/functional/Comparator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";
import { IRandomAccessContainer } from "../container/IRandomAccessContainer";

/**
 * Sort the smallest elements of `range` into the part before `middle`.
 *
 * Equivalent elements may change their relative order. The order of the
 * elements from `middle` on is unspecified. `std::ranges::partial_sort`
 * returns the end of the range.
 *
 * Performs `O(N log max(M, 2))` comparisons, where N is the length of `range`
 * and M the number of elements before `middle`.
 *
 * @param range Range to sort partially.
 * @param middle Position in `range` that ends the part to sort.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 */
export function partial_sort<
  Range extends Array<any> | IRandomAccessContainer<any>,
>(
  range: Range,
  middle: IRandomAccessContainer.IteratorType<Range>,
  comp: Comparator<IForwardContainer.ValueType<Range>> = less,
): void {
  // BEGIN() AND END() TYPE THE RANGE AS A FORWARD CONTAINER
  const position: IForwardContainer.IteratorType<Range> =
    middle as IForwardContainer.IteratorType<Range>;
  return base.partial_sort(begin(range), position, end(range), comp);
}
