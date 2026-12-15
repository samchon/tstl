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

export function shift_right<
  Range extends Array<any> | IBidirectionalContainer<any, any>,
>(range: Range, n: number): void {
  return base.shift_right(begin(range), end(range), n);
}
