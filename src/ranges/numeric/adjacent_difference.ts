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
import * as base from "../../numeric/adjacent_difference";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Write the differences of adjacent elements of `range` to the output range.
 *
 * The first output is the first element; each later output is
 * `subtracter(element, previous element)`. `output` may be the start of
 * `range`.
 *
 * @param range Range to difference.
 * @param output Start of the output range.
 * @param subtracter Binary operation taking an element and the one before it.
 * Defaults to {@link minus}.
 * @returns End of the output range.
 */
export function adjacent_difference<
  Range extends Array<any> | IForwardContainer<any>,
  OutputIterator extends Writeonly<
    IForwardIterator<IForwardContainer.ValueType<Range>, OutputIterator>
  >,
>(
  range: Range,
  output: OutputIterator,
  subtracter?: Operator<Range>,
): OutputIterator {
  return base.adjacent_difference(begin(range), end(range), output, subtracter);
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
