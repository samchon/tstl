//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/replace_copy";
import { Writeonly } from "../../internal/functional/Writeonly";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Copy `range`, writing `new_val` for each element equal to `old_val`.
 *
 * Elements compare with {@link equal_to}. The output range must not overlap
 * the input. `std::ranges::replace_copy` also returns the end of the input
 * range.
 *
 * @param range Range to copy from.
 * @param output Start of the output range.
 * @param old_val Value of the elements to replace.
 * @param new_val Value to write in their place.
 * @returns End of the output range.
 */
export function replace_copy<
  Range extends Array<any> | IForwardContainer<any>,
  OutputIterator extends Writeonly<
    IForwardIterator<IForwardContainer.ValueType<Range>, OutputIterator>
  >,
>(
  range: Range,
  output: OutputIterator,
  old_val: IForwardContainer.ValueType<Range>,
  new_val: IForwardContainer.ValueType<Range>,
): OutputIterator {
  return base.replace_copy(begin(range), end(range), output, old_val, new_val);
}
