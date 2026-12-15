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
import * as base from "../../numeric/adjacent_difference";
import { minus } from "../../numeric/minus";
import { IForwardContainer } from "../container/IForwardContainer";

export function adjacent_difference<
  Range extends Array<any> | IForwardContainer<any>,
  OutputIterator extends Writeonly<
    IForwardIterator<IForwardContainer.ValueType<Range>, OutputIterator>
  >,
>(
  range: Range,
  output: OutputIterator,
  subtracter: RangeOperator<Range> = <any>minus,
): OutputIterator {
  return base.adjacent_difference(begin(range), end(range), output, subtracter);
}
