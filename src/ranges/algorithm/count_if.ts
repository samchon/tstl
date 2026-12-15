//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/count_if";
import { UnaryPredicator } from "../../internal/functional/UnaryPredicator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Count the elements that satisfy `pred`.
 *
 * @param range Input range.
 * @param pred Predicate to test each element.
 *
 * @returns The number of matching elements.
 */
export function count_if<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  pred: UnaryPredicator<IForwardContainer.ValueType<Range>>,
): number {
  return base.count_if(begin(range), end(range), pred);
}
