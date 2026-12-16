//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/includes";
import { less } from "../../functional/less";
import { Comparator } from "../../internal/functional/Comparator";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { size } from "../../iterator/size";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Test whether sorted `range1` includes sorted `range2`.
 *
 * Both ranges must be sorted under `comp`. The result is `true` when, for each
 * value equivalent to k elements of `range2`, at least k elements of `range1`
 * are equivalent to it. An empty `range2` is always included.
 *
 * @param range1 First sorted range.
 * @param range2 Second sorted range.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 */
export function includes<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends IForwardContainer.SimilarType<Range1>,
>(
  range1: Range1,
  range2: Range2,
  comp: Comparator<IForwardContainer.ValueType<Range1>> = less,
): boolean {
  if (size(range1) < size(range2)) return false;

  // VIEW THE SECOND RANGE BY THE VALUE TYPE IT SHARES WITH THE FIRST
  return base.includes<
    IForwardContainer.IteratorType<Range1>,
    IForwardIterator<IForwardContainer.ValueType<Range1>>
  >(begin(range1), end(range1), begin(range2), end(range2), comp);
}
