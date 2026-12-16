//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/generate_n";
import { begin } from "../../iterator/begin";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Assign the results of `n` `gen()` calls to the first `n` elements of `range`.
 *
 * `range` must hold at least `n` elements. A nonpositive `n` assigns nothing.
 * `std::ranges::generate_n` takes an iterator instead of a range.
 *
 * @param range Range to assign.
 * @param n Number of elements to assign.
 * @param gen Function called once per element.
 * @returns Position after the last assigned element, or the start of `range`
 * when `n` is nonpositive.
 */
export function generate_n<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  n: number,
  gen: () => IForwardContainer.ValueType<Range>,
): IForwardContainer.IteratorType<Range> {
  return base.generate_n(begin(range), n, gen);
}
