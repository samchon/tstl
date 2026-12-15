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
 * Copy the elements from `middle` to the end, then copy the elements before
 * `middle`.
 *
 * @param range Input range to copy in rotated order.
 * @param middle Original position of the element that will come first.
 * @param output Iterator to the start of the destination.
 *
 * @returns The iterator immediately after the last value written.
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
