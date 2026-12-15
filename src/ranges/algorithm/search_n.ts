//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/search_n";
import { equal_to } from "../../functional/equal_to";
import { Comparator } from "../../internal/functional/Comparator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Find the first run of `count` consecutive elements that match `val`.
 *
 * @param range Range to search.
 * @param count Length of the requested run.
 * @param val Value to look for.
 * @param pred Predicate for equivalence. Defaults to {@link equal_to}.
 *
 * @returns The first iterator for a nonpositive count, the start of the run
 * when found, or the end of the range.
 */
export function search_n<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  count: number,
  val: IForwardContainer.ValueType<Range>,
  pred: Comparator<IForwardContainer.ValueType<Range>> = equal_to,
): IForwardContainer.IteratorType<Range> {
  return base.search_n(begin(range), end(range), count, val, pred);
}
