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

export function iota<
  Range extends Array<any> | IForwardContainer<IForwardIterator<number, any>>,
>(range: Range, value: number): void {
  return base.iota<IForwardIterator<number>>(begin(range), end(range), value);
}
