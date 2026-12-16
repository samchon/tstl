//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/set_union";
import { less } from "../../functional/less";
import { Comparator } from "../../internal/functional/Comparator";
import { Writeonly } from "../../internal/functional/Writeonly";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Copy the elements present in either of two sorted ranges.
 *
 * Both ranges must be sorted under `comp`. For a value equivalent to m elements
 * of `range1` and n of `range2`, all m elements in `range1` are copied,
 * followed by the last `max(n - m, 0)` of those in `range2`. The output is
 * sorted. The output range must not overlap either input.
 * `std::ranges::set_union` also returns the ends of both input ranges.
 *
 * @param range1 First sorted range.
 * @param range2 Second sorted range.
 * @param output Start of the output range.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 * @returns End of the output range.
 */
export function set_union<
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
  // VIEW THE SECOND RANGE BY THE VALUE TYPE IT SHARES WITH THE FIRST
  return base.set_union<
    IForwardContainer.IteratorType<Range1>,
    IForwardIterator<IForwardContainer.ValueType<Range1>>,
    OutputIterator
  >(begin(range1), end(range1), begin(range2), end(range2), output, comp);
}
