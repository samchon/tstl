//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/any_of";
import { UnaryPredicator } from "../../internal/functional/UnaryPredicator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Test whether at least one element of `range` satisfies `pred`.
 *
 * @param range Range to test.
 * @param pred Predicate applied to each element.
 * @returns Whether at least one element satisfies `pred`; `false` for an
 * empty range.
 */
export function any_of<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  pred: UnaryPredicator<IForwardContainer.ValueType<Range>>,
): boolean {
  return base.any_of(begin(range), end(range), pred);
}
