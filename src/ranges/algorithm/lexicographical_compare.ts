//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/lexicographical_compare";
import { less } from "../../functional/less";
import { BinaryPredicatorInferrer } from "../../internal/functional/BinaryPredicatorInferrer";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Test whether `range1` lexicographically precedes `range2`.
 *
 * The first pair of corresponding elements in which one precedes the other
 * decides the result. When one range is a proper prefix of the other, the
 * shorter one precedes.
 *
 * @param range1 First range.
 * @param range2 Second range.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 */
export function lexicographical_compare<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends IForwardContainer.SimilarType<Range1>,
>(
  range1: Range1,
  range2: Range2,
  comp: BinaryPredicatorInferrer<Range1, Range1> = less,
): boolean {
  // VIEW THE SECOND RANGE BY THE VALUE TYPE IT SHARES WITH THE FIRST
  return base.lexicographical_compare<
    IForwardContainer.IteratorType<Range1>,
    IForwardIterator<IForwardContainer.ValueType<Range1>>
  >(begin(range1), end(range1), begin(range2), end(range2), comp);
}
