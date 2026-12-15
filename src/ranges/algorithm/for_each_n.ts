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
 * Apply `fn` to the first `n` elements of `range`, in order.
 *
 * `range` must hold at least `n` elements. A nonpositive `n` visits no element,
 * where C++ leaves a negative `n` undefined. `std::ranges::for_each_n` takes
 * an iterator instead of a range and also returns `fn`.
 *
 * @template Func Type of `fn`, whose return value is discarded.
 * @param range Range to visit.
 * @param n Number of elements to visit.
 * @param fn Function applied to each element.
 * @returns Position after the last visited element, or the start of `range`
 * when `n` is nonpositive.
 */
export function for_each_n<
  Range extends Array<any> | IForwardContainer<any>,
  Func extends (val: IForwardContainer.ValueType<Range>) => any,
>(range: Range, n: number, fn: Func): IForwardContainer.IteratorType<Range> {
  return base.for_each_n(begin(range), n, fn);
}
