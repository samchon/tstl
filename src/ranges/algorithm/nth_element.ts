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
 * Partition the range so that `nth` holds the element it would have after
 * sorting. No element after `nth` precedes an element before it. Passing the
 * end as `nth` leaves the range unchanged.
 *
 * @param range Range modified in place.
 * @param nth Position to select. Use the end iterator to leave the range
 * unchanged.
 * @param comp Strict ordering predicate. Return `true` when the first argument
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
