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
 * Assign successive results of `gen()` to the range in traversal order.
 *
 * @param range Range modified in place.
 * @param gen Function invoked once for each assigned element.
 */
export function generate<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  gen: () => IForwardContainer.ValueType<Range>,
): void {
  return base.generate(begin(range), end(range), gen);
}
