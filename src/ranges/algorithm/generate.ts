//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/generate";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Assign the results of successive `gen()` calls to `range` in order.
 *
 * Returns nothing, where `std::ranges::generate` returns the end of the range.
 *
 * @param range Range to assign.
 * @param gen Function called once per element.
 */
export function generate<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  gen: () => IForwardContainer.ValueType<Range>,
): void {
  return base.generate(begin(range), end(range), gen);
}
