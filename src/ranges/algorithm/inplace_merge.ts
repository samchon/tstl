//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/inplace_merge";
import { less } from "../../functional/less";
import { Comparator } from "../../internal/functional/Comparator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IBidirectionalContainer } from "../container/IBidirectionalContainer";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Merge the sorted ranges of `range` split at `middle` in place.
 *
 * `[begin(range), middle)` and `[middle, end(range))` must be sorted under
 * `comp`. The merge is stable. Equivalent elements of the first range precede
 * those of the second. `std::ranges::inplace_merge` returns the end of the
 * range.
 *
 * Uses `O(N)` extra storage, where N is the length of `range`.
 *
 * @param range Range holding both sorted ranges.
 * @param middle End of the first sorted range and start of the second.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 */
export function inplace_merge<
  Range extends Array<any> | IBidirectionalContainer<any, any>,
>(
  range: Range,
  middle: IBidirectionalContainer.IteratorType<Range>,
  comp: Comparator<IForwardContainer.ValueType<Range>> = less,
): void {
  // BEGIN() AND END() TYPE THE RANGE AS A FORWARD CONTAINER
  const position: IForwardContainer.IteratorType<Range> =
    middle as IForwardContainer.IteratorType<Range>;
  return base.inplace_merge(begin(range), position, end(range), comp);
}
