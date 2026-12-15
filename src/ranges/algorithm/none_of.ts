//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/none_of";
import { UnaryPredicator } from "../../internal/functional/UnaryPredicator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Test whether no element of `range` satisfies `pred`.
 *
 * An empty range yields `true`.
 *
 * @param range Range to test.
 * @param pred Predicate applied to each element until one satisfies it.
 */
export function none_of<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  pred: UnaryPredicator<IForwardContainer.ValueType<Range>>,
): boolean {
  return base.none_of(begin(range), end(range), pred);
}
