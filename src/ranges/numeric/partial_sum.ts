//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import { Writeonly } from "../../internal/functional/Writeonly";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import * as base from "../../numeric/partial_sum";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Write the running sums of `range` to the output range.
 *
 * The first output is the first element; each later output is
 * `adder(previous output, element)`. `output` may be the start of `range`.
 *
 * @param range Range to sum.
 * @param output Start of the output range.
 * @param adder Binary operation combining the running sum with the next
 * element. Defaults to {@link plus}.
 * @returns End of the output range.
 */
export function partial_sum<
  Range extends Array<any> | IForwardContainer<any>,
  OutputIterator extends Writeonly<
    IForwardIterator<IForwardContainer.ValueType<Range>, OutputIterator>
  >,
>(
  range: Range,
  output: OutputIterator,
  adder?: Operator<Range>,
): OutputIterator {
  return base.partial_sum(begin(range), end(range), output, adder);
}

/**
 * Binary operation combining elements of two ranges into the first's type.
 */
type Operator<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends Array<any> | IForwardContainer<any> = Range1,
> = (
  x: IForwardContainer.ValueType<Range1>,
  y: IForwardContainer.ValueType<Range2>,
) => IForwardContainer.ValueType<Range1>;
