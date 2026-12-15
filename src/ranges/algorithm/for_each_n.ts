//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/for_each_n";
import { begin } from "../../iterator/begin";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Invoke `fn` on the first `n` elements of `range` in traversal order. The
 * range must contain at least `n` elements.
 *
 * @param range Input range.
 * @param n Number of elements to visit.
 * @param fn Function invoked for each element.
 *
 * @returns The iterator immediately after the visited elements.
 */
export function for_each_n<
  Range extends Array<any> | IForwardContainer<any>,
  Func extends (val: IForwardContainer.ValueType<Range>) => any,
>(range: Range, n: number, fn: Func): IForwardContainer.IteratorType<Range> {
  return base.for_each_n(begin(range), n, fn);
}
