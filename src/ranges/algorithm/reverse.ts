//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/reverse";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IBidirectionalContainer } from "../container/IBidirectionalContainer";

/**
 * Reverse the order of the elements in `range`.
 *
 * `std::ranges::reverse` returns the end of the range.
 *
 * @param range Range to reverse.
 */
export function reverse<
  Range extends Array<any> | IBidirectionalContainer<any, any>,
>(range: Range): void {
  return base.reverse(begin(range), end(range));
}
