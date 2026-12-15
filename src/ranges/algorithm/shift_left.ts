//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/shift_left";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Shift the elements of `range` toward its start by `n` positions.
 *
 * Moves each element from position `i + n` to position `i`. The last `n`
 * elements keep their former values, which C++ leaves unspecified. When `n`
 * is 0 or at least the length of the range, the range is unchanged. C++23
 * `std::ranges::shift_left` returns the subrange of the shifted elements.
 *
 * @param range Range to shift.
 * @param n Number of positions to shift, nonnegative.
 */
export function shift_left<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  n: number,
): void {
  return base.shift_left(begin(range), end(range), n);
}
