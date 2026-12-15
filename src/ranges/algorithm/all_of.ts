//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/all_of";
import { UnaryPredicator } from "../../internal/functional/UnaryPredicator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Test whether every element satisfies `pred`. An empty range satisfies this
 * condition.
 *
 * @param range Input range.
 * @param pred Predicate to test each element.
 *
 * @returns Whether every element satisfies the predicate.
 */
export function all_of<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  pred: UnaryPredicator<IForwardContainer.ValueType<Range>>,
): boolean {
  return base.all_of(begin(range), end(range), pred);
}
