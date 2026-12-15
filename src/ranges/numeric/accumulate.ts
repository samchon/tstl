//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import { RangeOperator } from "../../internal/functional/RangeOperator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import * as base from "../../numeric/accumulate";
import { IForwardContainer } from "../container/IForwardContainer";

export function accumulate<Range extends Array<any> | IForwardContainer<any>>(
  range: Range,
  init: IForwardContainer.ValueType<Range>,
  op?: RangeOperator<Range>,
): IForwardContainer.ValueType<Range> {
  return base.accumulate(begin(range), end(range), init, op);
}
