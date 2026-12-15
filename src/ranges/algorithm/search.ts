//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/search";
import { equal_to } from "../../functional/equal_to";
import { BinaryPredicatorInferrer } from "../../internal/functional/BinaryPredicatorInferrer";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Find the first occurrence of `range2` in `range1`.
 *
 * Elements compare with {@link equal_to}. An empty `range2` matches at the
 * start of `range1`. `std::ranges::search` also returns the end of the match.
 *
 * Performs `O(N * M)` comparisons, where N and M are the lengths of `range1`
 * and `range2`.
 *
 * @param range1 Range to search.
 * @param range2 Sequence to find.
 * @returns Start of the first occurrence, or the end of `range1` when none
 * exists.
 */
export function search<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends Array<any> | IForwardContainer.SimilarType<Range1>,
>(range1: Range1, range2: Range2): IForwardContainer.IteratorType<Range1>;

/**
 * Find the first occurrence of `range2` in `range1`.
 *
 * An empty `range2` matches at the start of `range1`. `std::ranges::search`
 * also returns the end of the match.
 *
 * Performs `O(N * M)` applications of `pred`, where N and M are the lengths of
 * `range1` and `range2`.
 *
 * @param range1 Range to search.
 * @param range2 Sequence to find.
 * @param pred Binary predicate: returns `true` when the arguments match.
 * @returns Start of the first occurrence, or the end of `range1` when none
 * exists.
 */
export function search<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends Array<any> | IForwardContainer<any>,
>(
  range1: Range1,
  range2: Range2,
  pred: BinaryPredicatorInferrer<Range1, Range2>,
): IForwardContainer.IteratorType<Range1>;

export function search<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends Array<any> | IForwardContainer<any>,
>(
  range1: Range1,
  range2: Range2,
  pred: BinaryPredicatorInferrer<Range1, Range2> = equal_to<unknown>,
): IForwardContainer.IteratorType<Range1> {
  return base.search(
    begin(range1),
    end(range1),
    begin(range2),
    end(range2),
    pred,
  );
}
