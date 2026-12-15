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
 * Sort the range in place under `comp`. Equivalent elements can change
 * relative order.
 *
 * @param range Range modified in place.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 */
export function sort<Range extends Array<any> | IRandomAccessContainer<any>>(
  range: Range,
  comp: Comparator<IForwardContainer.ValueType<Range>> = less,
): void {
  return base.sort(begin(range), end(range), comp);
}
