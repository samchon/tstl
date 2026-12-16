//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/nth_element";
import { less } from "../../functional/less";
import { Comparator } from "../../internal/functional/Comparator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";
import { IRandomAccessContainer } from "../container/IRandomAccessContainer";

/**
 * Rearrange `range` so that `nth` holds the element a sort puts there.
 *
 * No element at or after `nth` precedes an element before `nth`. The order of
 * the other elements within each of the two parts is unspecified. When `nth` is
 * the end of `range`, the range is unchanged. `std::ranges::nth_element`
 * returns the end of the range.
 *
 * Performs `O(N log N)` comparisons with `O(N)` extra storage, where N is the
 * length of `range`. `std::ranges::nth_element` performs `O(N)` comparisons on
 * average.
 *
 * @param range Range to rearrange.
 * @param nth Position in `range` whose sorted element to select.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 */
export function nth_element<
  Range extends Array<any> | IRandomAccessContainer<any>,
>(
  range: Range,
  nth: IRandomAccessContainer.IteratorType<Range>,
  comp: Comparator<IForwardContainer.ValueType<Range>> = less,
): void {
  // BEGIN() AND END() TYPE THE RANGE AS A FORWARD CONTAINER
  const position: IForwardContainer.IteratorType<Range> =
    nth as IForwardContainer.IteratorType<Range>;
  return base.nth_element(begin(range), position, end(range), comp);
}
