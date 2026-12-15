//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/find_end";
import { equal_to } from "../../functional/equal_to";
import { BinaryPredicatorInferrer } from "../../internal/functional/BinaryPredicatorInferrer";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Find the last contiguous occurrence of the second range in the first range.
 *
 * @param range1 First input range.
 * @param range2 Second input range.
 *
 * @returns The start of the last match, or the end of the first range if no
 * match exists.
 */
export function find_end<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends IForwardContainer.SimilarType<Range1>,
>(range1: Range1, range2: Range2): IForwardContainer.IteratorType<Range1>;

/**
 * Find the last contiguous occurrence of the second range in the first range.
 *
 * @param range1 First input range.
 * @param range2 Second input range.
 * @param pred Predicate for equivalence.
 *
 * @returns The start of the last match, or the end of the first range if no
 * match exists.
 */
export function find_end<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends Array<any> | IForwardContainer<any>,
>(
  range1: Range1,
  range2: Range2,
  pred: BinaryPredicatorInferrer<Range1, Range2>,
): IForwardContainer.IteratorType<Range1>;

export function find_end<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends Array<any> | IForwardContainer<any>,
>(
  range1: Range1,
  range2: Range2,
  pred: BinaryPredicatorInferrer<Range1, Range2> = equal_to<unknown>,
): IForwardContainer.IteratorType<Range1> {
  return base.find_end(
    begin(range1),
    end(range1),
    begin(range2),
    end(range2),
    pred,
  );
}
