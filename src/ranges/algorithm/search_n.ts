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
 * Find the first run of `count` consecutive elements equal to `val`.
 *
 * Each element compares as `pred(element, val)`. `std::ranges::search_n` also
 * returns the end of the match.
 *
 * @param range Range to search.
 * @param count Length of the run.
 * @param val Value every element of the run equals.
 * @param pred Binary predicate: returns `true` when the arguments match.
 * Defaults to {@link equal_to}.
 * @returns Start of the first run, the start of `range` when `count` is
 * nonpositive, or the end of `range` when no run exists.
 */
export function search_n<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  count: number,
  val: IForwardContainer.ValueType<Range>,
  pred: Comparator<IForwardContainer.ValueType<Range>> = equal_to,
): IForwardContainer.IteratorType<Range> {
  return base.search_n(begin(range), end(range), count, val, pred);
}
