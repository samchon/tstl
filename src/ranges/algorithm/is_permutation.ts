//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/is_permutation";
import { equal_to } from "../../functional/equal_to";
import { Comparator } from "../../internal/functional/Comparator";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { size } from "../../iterator/size";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Test whether the compared elements can be reordered to match, including
 * duplicates.
 *
 * @param range1 First input range.
 * @param range2 Second input range.
 * @param pred Predicate for equivalence. Defaults to {@link equal_to}.
 *
 * @returns Whether the ranges are permutations of each other.
 */
export function is_permutation<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends IForwardContainer.SimilarType<Range1>,
>(
  range1: Range1,
  range2: Range2,
  pred: Comparator<IForwardContainer.ValueType<Range1>> = equal_to<unknown>,
): boolean {
  if (size(range1) !== size(range2)) return false;

  // VIEW THE SECOND RANGE BY THE VALUE TYPE IT SHARES WITH THE FIRST
  return base.is_permutation<
    IForwardContainer.IteratorType<Range1>,
    IForwardIterator<IForwardContainer.ValueType<Range1>>
  >(begin(range1), end(range1), begin(range2), pred);
}
