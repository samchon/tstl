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
 * Find the last occurrence of `range2` within `range1`.
 *
 * Elements compare with {@link equal_to}. `std::ranges::find_end` also returns
 * the end of the match.
 *
 * Performs at most `M * (N - M + 1) + M * (M - 1) / 2` comparisons when
 * `N >= M` and `N * (N + 1) / 2` when `N < M`, where N and M are the lengths of
 * `range1` and `range2`. `std::ranges::find_end` bounds them at
 * `M * (N - M + 1)` when `N >= M` and at zero otherwise.
 *
 * @param range1 Range to search.
 * @param range2 Sequence to search for.
 * @returns Start of the last occurrence, or the end of `range1` when none
 * exists or `range2` is empty.
 */
export function find_end<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends IForwardContainer.SimilarType<Range1>,
>(range1: Range1, range2: Range2): IForwardContainer.IteratorType<Range1>;

/**
 * Find the last occurrence of `range2` within `range1`.
 *
 * `std::ranges::find_end` also returns the end of the match.
 *
 * Performs at most `M * (N - M + 1) + M * (M - 1) / 2` applications of `pred`
 * when `N >= M` and `N * (N + 1) / 2` when `N < M`, where N and M are the
 * lengths of `range1` and `range2`. `std::ranges::find_end` bounds them at
 * `M * (N - M + 1)` when `N >= M` and at zero otherwise.
 *
 * @param range1 Range to search.
 * @param range2 Sequence to search for.
 * @param pred Binary predicate: returns `true` when the arguments match.
 * @returns Start of the last occurrence, or the end of `range1` when none
 * exists or `range2` is empty.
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
