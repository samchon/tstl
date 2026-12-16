//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/copy_backward";
import { Writeonly } from "../../internal/functional/Writeonly";
import { IBidirectionalIterator } from "../../iterator/IBidirectionalIterator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IBidirectionalContainer } from "../container/IBidirectionalContainer";

/**
 * Copy the elements of `range` to the output range ending at `output`.
 *
 * The assignments run from the last element to the first. `output` must not lie
 * in `(begin(range), end(range)]`. `std::ranges::copy_backward` also returns
 * the end of the input range.
 *
 * @param range Range to copy.
 * @param output End of the output range.
 * @returns Start of the output range.
 */
export function copy_backward<
  Range extends Array<any> | IBidirectionalContainer<any, any>,
  OutputIterator extends Writeonly<
    IBidirectionalIterator<
      IBidirectionalContainer.ValueType<Range>,
      OutputIterator
    >
  >,
>(range: Range, output: OutputIterator): OutputIterator {
  type Iterator = IBidirectionalContainer.IteratorType<Range>;

  // BEGIN() AND END() TYPE THE RANGE AS A FORWARD CONTAINER
  return base.copy_backward<Iterator, OutputIterator>(
    begin(range) as Iterator,
    end(range) as Iterator,
    output,
  );
}
