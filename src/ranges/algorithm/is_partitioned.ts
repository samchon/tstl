//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/is_partitioned";
import { UnaryPredicator } from "../../internal/functional/UnaryPredicator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Test whether all elements satisfying `pred` precede all elements that fail
 * it.
 *
 * @param range Input range.
 * @param pred Predicate selecting the elements in the first partition.
 *
 * @returns Whether the range is partitioned by the predicate.
 */
export function is_partitioned<
  Range extends Array<any> | IForwardContainer<any>,
>(
  range: Range,
  pred: UnaryPredicator<IForwardContainer.ValueType<Range>>,
): boolean {
  return base.is_partitioned(begin(range), end(range), pred);
}
