//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/shift_right";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IBidirectionalContainer } from "../container/IBidirectionalContainer";

/**
 * Shift the elements of `range` toward its end by `n` positions.
 *
 * Moves the elements of the first `size - n` positions to the last
 * `size - n` positions in order. The first `n` elements keep their former
 * values. When `n` is 0 or at least the length of the range, the range is
 * unchanged. C++23 `std::ranges::shift_right` accepts a forward range. C++23
 * `std::ranges::shift_right` returns the subrange of the shifted elements.
 *
 * @param range Range to shift.
 * @param n Number of positions to shift, nonnegative.
 */
export function shift_right<
  Range extends Array<any> | IBidirectionalContainer<any, any>,
>(range: Range, n: number): void {
  return base.shift_right(begin(range), end(range), n);
}
