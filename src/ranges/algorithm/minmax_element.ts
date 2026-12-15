//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/minmax_element";
import { less } from "../../functional/less";
import { Comparator } from "../../internal/functional/Comparator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { Pair } from "../../utility/Pair";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Find the first minimum and the last maximum according to `comp`.
 *
 * @param range Input range.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 *
 * @returns A pair of iterators. Both equal the end of the range when it is
 * empty.
 */
export function minmax_element<
  Range extends Array<any> | IForwardContainer<any>,
>(
  range: Range,
  comp: Comparator<IForwardContainer.ValueType<Range>> = less,
): Pair<
  IForwardContainer.IteratorType<Range>,
  IForwardContainer.IteratorType<Range>
> {
  return base.minmax_element(begin(range), end(range), comp);
}
