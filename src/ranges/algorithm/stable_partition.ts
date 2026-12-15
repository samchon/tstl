//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/stable_partition";
import { UnaryPredicator } from "../../internal/functional/UnaryPredicator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IBidirectionalContainer } from "../container/IBidirectionalContainer";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Group matching elements before nonmatching elements, preserving the order
 * within each group.
 *
 * @param range Range modified in place.
 * @param pred Predicate selecting the elements in the first partition.
 *
 * @returns The beginning of the nonmatching group, or the end if all elements
 * match.
 */
export function stable_partition<
  Range extends Array<any> | IBidirectionalContainer<any, any>,
>(
  range: Range,
  pred: UnaryPredicator<IForwardContainer.ValueType<Range>>,
): IBidirectionalContainer.IteratorType<Range> {
  // BEGIN() AND END() TYPE THE RANGE AS A FORWARD CONTAINER
  return base.stable_partition(
    begin(range),
    end(range),
    pred,
  ) as IBidirectionalContainer.IteratorType<Range>;
}
