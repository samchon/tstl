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
 * Apply `fn` to each element of `range` in order.
 *
 * `std::ranges::for_each` also returns the end of the range.
 *
 * @template Func Type of `fn`, whose return value is discarded.
 * @param range Range to visit.
 * @param fn Function applied to each element.
 * @returns `fn`.
 */
export function for_each<
  Range extends Array<any> | IForwardContainer<any>,
  Func extends (val: IForwardContainer.ValueType<Range>) => any,
>(range: Range, fn: Func): Func {
  return base.for_each(begin(range), end(range), fn);
}
