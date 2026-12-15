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
 * Moves each element from position `i` to position `i + n`, in order from the
 * back. The first `n` elements keep their former values. When `n` is 0 or at
 * least the length of the range, the range is unchanged.
 *
 * C++23 `std::ranges::shift_right` accepts a forward range and returns the
 * subrange of the shifted elements; this overload requires a bidirectional
 * range and is declared to return `void`.
 *
 * @param range Range to shift.
 * @param n Number of positions to shift, nonnegative.
 */
export function shift_right<
  Range extends Array<any> | IBidirectionalContainer<any, any>,
>(range: Range, n: number): void {
  return base.shift_right(begin(range), end(range), n);
}
