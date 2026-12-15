//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/is_permutation";
import { equal_to } from "../../functional/equal_to";
import { Comparator } from "../../internal/functional/Comparator";
import { Temporary } from "../../internal/functional/Temporary";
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
  pred: Comparator<IForwardContainer.ValueType<Range1>> = <any>equal_to,
): boolean {
  if (size(range1) !== size(range2)) return false;
  else
    return base.is_permutation(
      begin(range1),
      end(range1),
      <Temporary>begin(range2),
      pred,
    );
}
