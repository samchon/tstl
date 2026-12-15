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
 * Copy `range`, writing `new_val` for each element satisfying `pred`.
 *
 * The output range must not overlap the input. `std::ranges::replace_copy_if`
 * also returns the end of the input range.
 *
 * @param range Range to copy from.
 * @param output Start of the output range.
 * @param pred Predicate selecting the elements to replace.
 * @param new_val Value to write in their place.
 * @returns End of the output range.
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
