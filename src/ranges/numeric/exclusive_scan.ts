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
import * as base from "../../numeric/exclusive_scan";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Write the exclusive prefix sums of `range` to the output range.
 *
 * The `i`th output, counting from `0`, combines `init` with the first `i`
 * elements from left to right, so the first output is `init`. `output` may be
 * the start of `range`.
 *
 * @param range Range to scan.
 * @param output Start of the output range.
 * @param init Initial value.
 * @param adder Binary operation combining the running sum with the next
 * element. Defaults to {@link plus}.
 * @returns End of the output range.
 */
export function exclusive_scan<
  Range extends Array<any> | IForwardContainer<any>,
  OutputIterator extends Writeonly<
    IForwardIterator<IForwardContainer.ValueType<Range>, OutputIterator>
  >,
>(
  range: Range,
  output: OutputIterator,
  init: IForwardContainer.ValueType<Range>,
  adder?: Operator<Range>,
): OutputIterator {
  return base.exclusive_scan(begin(range), end(range), output, init, adder);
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
