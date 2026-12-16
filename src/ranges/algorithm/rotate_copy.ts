//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/rotate_copy";
import { Writeonly } from "../../internal/functional/Writeonly";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Copy `range` to the output rotated to start at `middle`.
 *
 * `middle` must be a position in `range`, its end included. Copies the
 * elements from `middle` to the end, then those before `middle`. The output
 * range must not overlap the input. `std::ranges::rotate_copy` also returns
 * the end of the input range.
 *
 * @param range Range to copy from.
 * @param middle Position in `range` of the element to copy first.
 * @param output Start of the output range.
 * @returns End of the output range.
 */
export function rotate_copy<
  Range extends Array<any> | IForwardContainer<any>,
  OutputIterator extends Writeonly<
    IForwardIterator<IForwardContainer.ValueType<Range>, OutputIterator>
  >,
>(
  range: Range,
  middle: IForwardContainer.IteratorType<Range>,
  output: OutputIterator,
): OutputIterator {
  return base.rotate_copy(begin(range), middle, end(range), output);
}
