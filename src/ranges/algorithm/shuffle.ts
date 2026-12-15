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
 * Randomly permute the range in place using `Math.random`.
 *
 * @param range Range modified in place.
 */
export function shuffle<Range extends Array<any> | IRandomAccessContainer<any>>(
  range: Range,
): void {
  return base.shuffle(begin(range), end(range));
}
