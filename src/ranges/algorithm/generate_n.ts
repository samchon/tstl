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
 * Assign `n` successive results of `gen()` in traversal order.
 *
 * @param range Range modified in place.
 * @param n Number of elements to generate.
 * @param gen Function invoked once for each assigned element.
 *
 * @returns The iterator immediately after the last value written.
 */
export function generate_n<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  n: number,
  gen: () => IForwardContainer.ValueType<Range>,
): IForwardContainer.IteratorType<Range> {
  return base.generate_n(begin(range), n, gen);
}
