//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/reverse_copy";
import { Writeonly } from "../../internal/functional/Writeonly";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IBidirectionalContainer } from "../container/IBidirectionalContainer";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Copy `range` to the output in reverse order.
 *
 * The output range must not overlap the input.
 *
 * @param range Range to copy from.
 * @param output Start of the output range.
 * @returns The end of the output range.
 */
export function reverse_copy<
  Range extends Array<any> | IBidirectionalContainer<any, any>,
  OutputIterator extends Writeonly<
    IForwardIterator<IForwardContainer.ValueType<Range>, OutputIterator>
  >,
>(range: Range, output: OutputIterator): OutputIterator {
  return base.reverse_copy(begin(range), end(range), output);
}
