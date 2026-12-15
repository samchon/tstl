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
 * Copy the range in reverse order.
 *
 * @param range Input range.
 * @param output Iterator to the start of the destination.
 *
 * @returns The iterator immediately after the last value written.
 */
export function reverse_copy<
  Range extends Array<any> | IBidirectionalContainer<any, any>,
  OutputIterator extends Writeonly<
    IForwardIterator<IForwardContainer.ValueType<Range>, OutputIterator>
  >,
>(range: Range, output: OutputIterator): OutputIterator {
  return base.reverse_copy(begin(range), end(range), output);
}
