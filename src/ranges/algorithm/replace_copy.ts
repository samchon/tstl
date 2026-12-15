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
 * Copy the range, substituting `new_val` for each element equal to `old_val`.
 *
 * @param range Input range.
 * @param output Iterator to the start of the destination.
 * @param old_val Value to replace.
 * @param new_val Replacement value.
 *
 * @returns The iterator immediately after the last value written.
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
