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
 * Reorder `range` so that elements satisfying `pred` precede the rest.
 *
 * Each group keeps the relative order of its elements.
 *
 * @param range Range to reorder.
 * @param pred Predicate selecting the elements of the first group.
 * @returns The start of the second group, or the end of `range` when every
 * element satisfies `pred`.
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
