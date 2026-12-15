//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/equal";
import { equal_to } from "../../functional/equal_to";
import { BinaryPredicatorInferrer } from "../../internal/functional/BinaryPredicatorInferrer";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { size } from "../../iterator/size";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Test whether two ranges have the same length and equal elements.
 *
 * Elements compare with {@link equal_to}.
 *
 * @param range1 First range.
 * @param range2 Second range.
 */
export function equal<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends IForwardContainer.SimilarType<Range1>,
>(range1: Range1, range2: Range2): boolean;

/**
 * Test whether two ranges have the same length and equal elements.
 *
 * @param range1 First range.
 * @param range2 Second range.
 * @param pred Equivalence relation: returns `true` when the arguments are
 * equal.
 */
export function equal<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends Array<any> | IForwardContainer<any>,
>(
  range1: Range1,
  range2: Range2,
  pred: BinaryPredicatorInferrer<Range1, Range2>,
): boolean;

export function equal<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends Array<any> | IForwardContainer<any>,
>(
  range1: Range1,
  range2: Range2,
  pred: BinaryPredicatorInferrer<Range1, Range2> = equal_to<unknown>,
): boolean {
  if (size(range1) !== size(range2)) return false;
  else return base.equal(begin(range1), end(range1), begin(range2), pred);
}
