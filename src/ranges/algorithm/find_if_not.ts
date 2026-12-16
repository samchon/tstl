//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/find_if_not";
import { UnaryPredicator } from "../../internal/functional/UnaryPredicator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Find the first element of `range` that does not satisfy `pred`.
 *
 * @param range Range to search.
 * @param pred Predicate applied to each element.
 * @returns Position of the first such element, or the end of `range` when none
 * exists.
 */
export function find_if_not<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  pred: UnaryPredicator<IForwardContainer.ValueType<Range>>,
): IForwardContainer.IteratorType<Range> {
  return base.find_if_not(begin(range), end(range), pred);
}
