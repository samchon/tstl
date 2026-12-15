//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/copy_if";
import { UnaryPredicator } from "../../internal/functional/UnaryPredicator";
import { Writeonly } from "../../internal/functional/Writeonly";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Copy the elements of `range` that satisfy `pred`, in order.
 *
 * The output range must not overlap `range`. `std::ranges::copy_if` also
 * returns the end of the input range.
 *
 * @param range Range to copy from.
 * @param output Start of the output range.
 * @param pred Predicate applied to each element.
 * @returns End of the output range.
 */
export function copy_if<
  Range extends Array<any> | IForwardContainer<any>,
  OutputIterator extends Writeonly<
    IForwardIterator<IForwardContainer.ValueType<Range>, OutputIterator>
  >,
>(
  range: Range,
  output: OutputIterator,
  pred: UnaryPredicator<IForwardContainer.ValueType<Range>>,
): OutputIterator {
  return base.copy_if(begin(range), end(range), output, pred);
}
