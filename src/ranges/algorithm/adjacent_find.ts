//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/adjacent_find";
import { equal_to } from "../../functional/equal_to";
import { Comparator } from "../../internal/functional/Comparator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Find the first pair of adjacent elements that satisfy `pred`.
 *
 * @param range Range to search.
 * @param pred Binary predicate applied to each pair of adjacent elements:
 * returns `true` when the pair matches. Defaults to {@link equal_to}.
 * @returns Position of the first element of the first matching pair, or the end
 * of `range` when no pair matches.
 */
export function adjacent_find<
  Range extends Array<any> | IForwardContainer<any>,
>(
  range: Range,
  pred: Comparator<IForwardContainer.ValueType<Range>> = equal_to,
): IForwardContainer.IteratorType<Range> {
  return base.adjacent_find(begin(range), end(range), pred);
}
