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
 * Test whether every element of `range` satisfies `pred`.
 *
 * @param range Range to test.
 * @param pred Predicate applied to each element.
 * @returns `true` when every element satisfies `pred`, including for an empty
 * range.
 */
export function all_of<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  pred: UnaryPredicator<IForwardContainer.ValueType<Range>>,
): boolean {
  return base.all_of(begin(range), end(range), pred);
}
