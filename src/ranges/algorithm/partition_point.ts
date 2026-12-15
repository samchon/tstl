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
 * Find where a range already partitioned by `pred` changes from matching to
 * nonmatching elements.
 *
 * @param range Input range.
 * @param pred Predicate selecting the elements in the first partition.
 *
 * @returns The first nonmatching iterator, or the end of the range.
 */
export function partition_point<
  Range extends Array<any> | IForwardContainer<any>,
>(
  range: Range,
  pred: UnaryPredicator<IForwardContainer.ValueType<Range>>,
): IForwardContainer.IteratorType<Range> {
  return base.partition_point(begin(range), end(range), pred);
}
