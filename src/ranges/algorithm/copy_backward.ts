//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/copy_backward";
import { Temporary } from "../../internal/functional/Temporary";
import { Writeonly } from "../../internal/functional/Writeonly";
import { IBidirectionalIterator } from "../../iterator/IBidirectionalIterator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IBidirectionalContainer } from "../container/IBidirectionalContainer";

/**
 * Copy `range` by writing from the end of the destination toward its
 * beginning. Use this direction for overlapping ranges when the destination
 * ends at or after the end of `range`. The destination must provide enough
 * writable positions before `output`.
 *
 * @param range Input range.
 * @param output Exclusive end of the destination range.
 *
 * @returns The beginning of the copied range. Returns `output` when the
 * input range is empty.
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
  return base.copy_backward(begin(range), end(range), <Temporary>output);
}
