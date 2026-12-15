//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/find_first_of";
import { equal_to } from "../../functional/equal_to";
import { BinaryPredicatorInferrer } from "../../internal/functional/BinaryPredicatorInferrer";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Find the first element of `range1` found in `range2`.
 *
 * Elements compare with {@link equal_to}.
 *
 * Performs at most `N M` comparisons, where N and M are the lengths of `range1`
 * and `range2`.
 *
 * @param range1 Range to search.
 * @param range2 Values to search for.
 * @returns Position of the first match in `range1`, or the end of `range1` when
 * none exists.
 */
export function find_first_of<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends IForwardContainer.SimilarType<Range1>,
>(range1: Range1, range2: Range2): IForwardContainer.IteratorType<Range1>;

/**
 * Find the first element of `range1` found in `range2`.
 *
 * Performs at most `N M` applications of `pred`, where N and M are the lengths
 * of `range1` and `range2`.
 *
 * @param range1 Range to search.
 * @param range2 Values to search for.
 * @param pred Equivalence relation: returns `true` when the arguments are
 * equal.
 * @returns Position of the first match in `range1`, or the end of `range1` when
 * none exists.
 */
export function find_first_of<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends Array<any> | IForwardContainer<any>,
>(
  range1: Range1,
  range2: Range2,
  pred: BinaryPredicatorInferrer<Range1, Range2>,
): IForwardContainer.IteratorType<Range1>;

export function find_first_of<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends Array<any> | IForwardContainer<any>,
>(
  range1: Range1,
  range2: Range2,
  pred: BinaryPredicatorInferrer<Range1, Range2> = equal_to<unknown>,
): IForwardContainer.IteratorType<Range1> {
  return base.find_first_of(
    begin(range1),
    end(range1),
    begin(range2),
    end(range2),
    pred,
  );
}
