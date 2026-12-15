//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/remove_if";
import { UnaryPredicator } from "../../internal/functional/UnaryPredicator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Remove the elements of `range` satisfying `pred`.
 *
 * The kept elements move to the front in their original order. The elements
 * from the returned position to the end of `range` keep their former values,
 * which C++ leaves unspecified. `range` keeps its size; erase from the
 * returned position to its end to shrink it. `std::ranges::remove_if` also
 * returns the end of the range.
 *
 * @param range Range to remove from.
 * @param pred Predicate selecting the elements to remove.
 * @returns End of the kept elements.
 */
export function remove_if<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  pred: UnaryPredicator<IForwardContainer.ValueType<Range>>,
): IForwardContainer.IteratorType<Range> {
  return base.remove_if(begin(range), end(range), pred);
}
