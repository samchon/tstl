//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/shuffle";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IRandomAccessContainer } from "../container/IRandomAccessContainer";

/**
 * Randomly permute the elements of `range`.
 *
 * Every permutation is equally likely. Draws from `Math.random`, where C++
 * takes a uniform random bit generator. `std::ranges::shuffle` returns the end
 * of the range.
 *
 * @param range Range to permute.
 */
export function shuffle<Range extends Array<any> | IRandomAccessContainer<any>>(
  range: Range,
): void {
  return base.shuffle(begin(range), end(range));
}
