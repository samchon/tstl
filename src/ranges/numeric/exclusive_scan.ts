//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import { RangeOperator } from "../../internal/functional/RangeOperator";
import { Writeonly } from "../../internal/functional/Writeonly";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import * as base from "../../numeric/exclusive_scan";
import { plus } from "../../numeric/plus";
import { IForwardContainer } from "../container/IForwardContainer";

export function exclusive_scan<
  Range extends Array<any> | IForwardContainer<any>,
  OutputIterator extends Writeonly<
    IForwardIterator<IForwardContainer.ValueType<Range>, OutputIterator>
  >,
>(
  range: Range,
  output: OutputIterator,
  init: IForwardContainer.ValueType<Range>,
  adder: RangeOperator<Range> = <any>plus,
): OutputIterator {
  return base.exclusive_scan(begin(range), end(range), output, init, adder);
}
