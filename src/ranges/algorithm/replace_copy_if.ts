//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/replace_copy_if";
import { UnaryPredicator } from "../../internal/functional/UnaryPredicator";
import { Writeonly } from "../../internal/functional/Writeonly";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Copy the range, substituting `new_val` for every element that satisfies
 * `pred`.
 *
 * @param range Input range.
 * @param output Iterator to the start of the destination.
 * @param pred Predicate selecting elements to replace.
 * @param new_val Replacement value.
 *
 * @returns The iterator immediately after the last value written.
 */
export function replace_copy_if<
  Range extends Array<any> | IForwardContainer<any>,
  OutputIterator extends Writeonly<
    IForwardIterator<IForwardContainer.ValueType<Range>, OutputIterator>
  >,
>(
  range: Range,
  output: OutputIterator,
  pred: UnaryPredicator<IForwardContainer.ValueType<Range>>,
  new_val: IForwardContainer.ValueType<Range>,
): OutputIterator {
  return base.replace_copy_if(begin(range), end(range), output, pred, new_val);
}
