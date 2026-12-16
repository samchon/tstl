//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/min_element";
import { less } from "../../functional/less";
import { Comparator } from "../../internal/functional/Comparator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Find the smallest element of `range` under `comp`.
 *
 * @param range Range to search.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 * @returns Position of the first smallest element, or the end of `range` when
 * it is empty.
 */
export function min_element<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  comp: Comparator<IForwardContainer.ValueType<Range>> = less,
): IForwardContainer.IteratorType<Range> {
  return base.min_element(begin(range), end(range), comp);
}
