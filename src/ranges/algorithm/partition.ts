//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/partition";
import { UnaryPredicator } from "../../internal/functional/UnaryPredicator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IBidirectionalContainer } from "../container/IBidirectionalContainer";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Reorder the range so that elements satisfying `pred` precede the others.
 *
 * @param range Range modified in place.
 * @param pred Predicate selecting the elements in the first partition.
 *
 * @returns The beginning of the nonmatching group, or the end if all elements
 * match.
 */
export function partition<
  Range extends Array<any> | IBidirectionalContainer<any, any>,
>(
  range: Range,
  pred: UnaryPredicator<IForwardContainer.ValueType<Range>>,
): IBidirectionalContainer.IteratorType<Range> {
  // BEGIN() AND END() TYPE THE RANGE AS A FORWARD CONTAINER
  return base.partition(
    begin(range),
    end(range),
    pred,
  ) as IBidirectionalContainer.IteratorType<Range>;
}
