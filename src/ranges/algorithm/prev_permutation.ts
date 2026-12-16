//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/prev_permutation";
import { less } from "../../functional/less";
import { Comparator } from "../../internal/functional/Comparator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IBidirectionalContainer } from "../container/IBidirectionalContainer";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Rearrange `range` into its previous lexicographic permutation.
 *
 * Before the first permutation, the range wraps to the last, reverse-sorted
 * one. `std::ranges::prev_permutation` also returns the end of the range.
 *
 * @param range Range to permute.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 * @returns `false` when the range wrapped to its last permutation, `true`
 * otherwise.
 */
export function prev_permutation<
  Range extends Array<any> | IBidirectionalContainer<any, any>,
>(
  range: Range,
  comp: Comparator<IForwardContainer.ValueType<Range>> = less,
): boolean {
  return base.prev_permutation(begin(range), end(range), comp);
}
