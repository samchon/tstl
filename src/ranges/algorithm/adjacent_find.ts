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
 * Find the first adjacent pair that satisfies `pred`.
 *
 * @param range Range to search.
 * @param pred Predicate for equivalence. Defaults to {@link equal_to}.
 *
 * @returns The first iterator in the matching pair, or the end of the range.
 */
export function adjacent_find<
  Range extends Array<any> | IForwardContainer<any>,
>(
  range: Range,
  pred: Comparator<IForwardContainer.ValueType<Range>> = equal_to,
): IForwardContainer.IteratorType<Range> {
  return base.adjacent_find(begin(range), end(range), pred);
}
