//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/merge";
import { less } from "../../functional/less";
import { Comparator } from "../../internal/functional/Comparator";
import { Temporary } from "../../internal/functional/Temporary";
import { Writeonly } from "../../internal/functional/Writeonly";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Stably merge two sorted ranges into an output range. Equivalent elements
 * from the first range precede those from the second. The destination must not
 * overlap either input range.
 *
 * @param range1 First sorted input range.
 * @param range2 Second sorted input range.
 * @param output Iterator to the start of the destination.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 *
 * @returns The iterator immediately after the last value written.
 */
export function merge<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends IForwardContainer.SimilarType<Range1>,
  OutputIterator extends Writeonly<
    IForwardIterator<IForwardContainer.ValueType<Range1>, OutputIterator>
  >,
>(
  range1: Range1,
  range2: Range2,
  output: OutputIterator,
  comp: Comparator<IForwardContainer.ValueType<Range1>> = less,
): OutputIterator {
  return base.merge(
    begin(range1),
    end(range1),
    <Temporary>begin(range2),
    end(range2),
    output,
    comp,
  );
}
