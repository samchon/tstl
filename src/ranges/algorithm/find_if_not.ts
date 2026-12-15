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
 * Find the first element that fails `pred`.
 *
 * @param range Range to search.
 * @param pred Predicate to test each element.
 *
 * @returns The first iterator whose element fails `pred`, or the end of the
 * range.
 */
export function find_if_not<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  pred: UnaryPredicator<IForwardContainer.ValueType<Range>>,
): IForwardContainer.IteratorType<Range> {
  return base.find_if_not(begin(range), end(range), pred);
}
