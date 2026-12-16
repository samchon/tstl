//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/unique_copy";
import { equal_to } from "../../functional/equal_to";
import { BinaryPredicator } from "../../internal/functional/BinaryPredicator";
import { Writeonly } from "../../internal/functional/Writeonly";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Copy the first element of each run of equal elements of `range`.
 *
 * Each element compares with the last element copied, as
 * `pred(element, copied)`, where C++ calls `pred(copied, element)`. The output
 * range must not overlap the input.
 * `std::ranges::unique_copy` also returns the end of the input range.
 *
 * @param range Range to copy from.
 * @param output Start of the output range.
 * @param pred Equivalence relation: returns `true` when the arguments are
 * equal. Defaults to {@link equal_to}.
 * @returns End of the output range.
 */
export function unique_copy<
  Range extends Array<any> | IForwardContainer<any>,
  OutputIterator extends Writeonly<
    IForwardIterator<IForwardContainer.ValueType<Range>, OutputIterator>
  >,
>(
  range: Range,
  output: OutputIterator,
  pred: BinaryPredicator<IForwardContainer.ValueType<Range>> = equal_to,
): OutputIterator {
  return base.unique_copy(begin(range), end(range), output, pred);
}
