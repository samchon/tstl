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
import * as base from "../../numeric/inclusive_scan";
import { IForwardContainer } from "../container/IForwardContainer";

export function inclusive_scan<
  Range extends Array<any> | IForwardContainer<any>,
  OutputIterator extends Writeonly<
    IForwardIterator<IForwardContainer.ValueType<Range>, OutputIterator>
  >,
>(
  range: Range,
  output: OutputIterator,
  adder?: RangeOperator<Range>,
  init?: IForwardContainer.ValueType<Range>,
): OutputIterator {
  return base.inclusive_scan(begin(range), end(range), output, adder, init);
}
