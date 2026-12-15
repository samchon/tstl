//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/remove_copy";
import { Writeonly } from "../../internal/functional/Writeonly";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Copy the elements of `range` not equal to `val` to the output.
 *
 * Elements compare with {@link equal_to}. The output range must not overlap
 * the input. `std::ranges::remove_copy` also returns the end of the input
 * range.
 *
 * @param range Range to copy from.
 * @param output Start of the output range.
 * @param val Value of the elements to skip.
 * @returns End of the output range.
 */
export function remove_copy<
  Range extends Array<any> | IForwardContainer<any>,
  OutputIterator extends Writeonly<
    IForwardIterator<IForwardContainer.ValueType<Range>, OutputIterator>
  >,
>(
  range: Range,
  output: OutputIterator,
  val: IForwardContainer.ValueType<Range>,
): OutputIterator {
  return base.remove_copy(begin(range), end(range), output, val);
}
