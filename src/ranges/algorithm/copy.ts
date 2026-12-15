//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/copy";
import { Writeonly } from "../../internal/functional/Writeonly";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Copy `range` in traversal order. The destination must have room for the
 * copied elements or accept inserts. If the ranges overlap, copy forward only
 * when the destination begins at or before the start of `range`.
 *
 * @param range Input range.
 * @param output Iterator to the start of the destination.
 *
 * @returns The iterator immediately after the last value written.
 */
export function copy<
  Range extends Array<any> | IForwardContainer<any>,
  OutputIterator extends Writeonly<
    IForwardIterator<IForwardContainer.ValueType<Range>, OutputIterator>
  >,
>(range: Range, output: OutputIterator): OutputIterator {
  return base.copy(begin(range), end(range), output);
}
