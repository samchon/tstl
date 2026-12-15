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
 * Place the smallest elements in sorted order before `middle`. The remaining
 * elements have unspecified order.
 *
 * @param range Range modified in place.
 * @param middle Exclusive end of the prefix to sort.
 * @param comp Strict ordering predicate. Return `true` when the first argument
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
