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

export function shift_left<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  n: number,
): void {
  return base.shift_left(begin(range), end(range), n);
}
