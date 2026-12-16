//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import * as base from "../../numeric/iota";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Assign consecutive numbers to the elements of `range`.
 *
 * C++23 `std::ranges::iota` returns the end of the range and the next value;
 * this function returns nothing.
 *
 * @param range Range to fill.
 * @param value Number assigned to the first element; each later element
 * receives one more than the element before it.
 */
export function iota<
  Range extends Array<any> | IForwardContainer<IForwardIterator<number, any>>,
>(range: Range, value: number): void {
  return base.iota<IForwardIterator<number>>(begin(range), end(range), value);
}
