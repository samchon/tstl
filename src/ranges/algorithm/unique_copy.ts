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
 * Copy only the first element of each consecutive run of equivalent elements.
 *
 * @param range Input range.
 * @param output Iterator to the start of the destination.
 * @param pred Predicate for equivalence. Defaults to {@link equal_to}.
 *
 * @returns The iterator immediately after the last value written.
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
