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
 * Replace every element of `range` satisfying `pred` with `new_val`.
 *
 * `std::ranges::replace_if` returns the end of the range.
 *
 * @param range Range to modify.
 * @param pred Predicate selecting the elements to replace.
 * @param new_val Value to assign.
 */
export function replace_if<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  pred: UnaryPredicator<IForwardContainer.ValueType<Range>>,
  new_val: IForwardContainer.ValueType<Range>,
): void {
  return base.replace_if(begin(range), end(range), pred, new_val);
}
