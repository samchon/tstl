//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/remove_copy_if";
import { UnaryPredicator } from "../../internal/functional/UnaryPredicator";
import { Writeonly } from "../../internal/functional/Writeonly";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Copy elements that fail `pred`, preserving their order.
 *
 * @param range Input range.
 * @param output Iterator to the start of the destination.
 * @param pred Predicate selecting elements to exclude.
 *
 * @returns The iterator immediately after the last value written.
 */
export function remove_copy_if<
  Range extends Array<any> | IForwardContainer<any>,
  OutputIterator extends Writeonly<
    IForwardIterator<IForwardContainer.ValueType<Range>, OutputIterator>
  >,
>(
  range: Range,
  output: OutputIterator,
  pred: UnaryPredicator<IForwardContainer.ValueType<Range>>,
): OutputIterator {
  return base.remove_copy_if(begin(range), end(range), output, pred);
}
