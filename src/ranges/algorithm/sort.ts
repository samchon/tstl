//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/sort";
import { less } from "../../functional/less";
import { Comparator } from "../../internal/functional/Comparator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";
import { IRandomAccessContainer } from "../container/IRandomAccessContainer";

/**
 * Sort `range` in place.
 *
 * Equivalent elements may change their relative order. `std::ranges::sort`
 * returns the end of the range.
 *
 * Performs `O(N log N)` comparisons with `O(N)` extra storage, where N is the
 * length of `range`.
 *
 * @param range Range to sort.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 */
export function sort<Range extends Array<any> | IRandomAccessContainer<any>>(
  range: Range,
  comp: Comparator<IForwardContainer.ValueType<Range>> = less,
): void {
  return base.sort(begin(range), end(range), comp);
}
