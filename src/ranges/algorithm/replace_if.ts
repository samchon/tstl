//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/replace_if";
import { UnaryPredicator } from "../../internal/functional/UnaryPredicator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Assign `new_val` to every element that satisfies `pred`.
 *
 * @param range Range modified in place.
 * @param pred Predicate selecting elements to replace.
 * @param new_val Replacement value.
 */
export function replace_if<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  pred: UnaryPredicator<IForwardContainer.ValueType<Range>>,
  new_val: IForwardContainer.ValueType<Range>,
): void {
  return base.replace_if(begin(range), end(range), pred, new_val);
}
