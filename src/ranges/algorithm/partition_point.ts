//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/partition_point";
import { UnaryPredicator } from "../../internal/functional/UnaryPredicator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Find the end of the first group of `range` partitioned by `pred`.
 *
 * Every element satisfying `pred` must precede every element that does not.
 *
 * Performs `O(log N)` applications of `pred`, where N is the length of `range`.
 * Moves an iterator that is not random-access `O(N)` times.
 *
 * @param range Partitioned range to search.
 * @param pred Predicate selecting the elements of the first group.
 * @returns Position of the first element not satisfying `pred`, or the end of
 * `range` when every element satisfies it.
 */
export function partition_point<
  Range extends Array<any> | IForwardContainer<any>,
>(
  range: Range,
  pred: UnaryPredicator<IForwardContainer.ValueType<Range>>,
): IForwardContainer.IteratorType<Range> {
  return base.partition_point(begin(range), end(range), pred);
}
