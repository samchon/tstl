//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/unique";
import { equal_to } from "../../functional/equal_to";
import { BinaryPredicator } from "../../internal/functional/BinaryPredicator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Remove all but the first of each run of equal elements in `range`.
 *
 * Each element compares with the last element kept, as `pred(kept, element)`.
 * The kept elements move to the front in their original order. The elements
 * from the returned position to the end of `range` keep their former values,
 * which C++ leaves unspecified. `range` keeps its size; erase from the
 * returned position to its end to shrink it. `std::ranges::unique` also
 * returns the end of the range.
 *
 * @param range Range to modify.
 * @param pred Equivalence relation: returns `true` when the arguments are
 * equal. Defaults to {@link equal_to}.
 * @returns End of the kept elements.
 */
export function unique<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  pred: BinaryPredicator<IForwardContainer.ValueType<Range>> = equal_to,
): IForwardContainer.IteratorType<Range> {
  return base.unique(begin(range), end(range), pred);
}
