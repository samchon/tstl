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
import * as base from "../../numeric/inclusive_scan";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Write the inclusive prefix sums of `range` to the output range.
 *
 * The `i`th output, counting from `0`, combines the first `i + 1` elements
 * from left to right, after `init` when it is given. `output` may be the
 * start of `range`.
 *
 * @param range Range to scan.
 * @param output Start of the output range.
 * @param adder Binary operation combining the running sum with the next
 * element. Defaults to {@link plus}.
 * @param init Value combined before the first element. When omitted, the
 * first output is the first element.
 * @returns End of the output range.
 */
export function inclusive_scan<
  Range extends Array<any> | IForwardContainer<any>,
  OutputIterator extends Writeonly<
    IForwardIterator<IForwardContainer.ValueType<Range>, OutputIterator>
  >,
>(
  range: Range,
  output: OutputIterator,
  adder?: Operator<Range>,
  init?: IForwardContainer.ValueType<Range>,
): OutputIterator {
  return base.inclusive_scan(begin(range), end(range), output, adder, init);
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
