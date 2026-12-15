//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/for_each";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Invoke `fn` for each element in traversal order.
 *
 * @param range Input range.
 * @param fn Function invoked for each element.
 *
 * @returns The function that was applied.
 */
export function for_each<
  Range extends Array<any> | IForwardContainer<any>,
  Func extends (val: IForwardContainer.ValueType<Range>) => any,
>(range: Range, fn: Func): Func {
  return base.for_each(begin(range), end(range), fn);
}
