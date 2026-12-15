//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/partition_copy";
import { UnaryPredicator } from "../../internal/functional/UnaryPredicator";
import { Writeonly } from "../../internal/functional/Writeonly";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { Pair } from "../../utility/Pair";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Copy each element of `range` to one of two outputs by `pred`.
 *
 * Each output receives its elements in input order. The output ranges must not
 * overlap the input. `std::ranges::partition_copy` also returns the end of the
 * input range.
 *
 * @param range Range to copy from.
 * @param output_true Start of the output range for elements satisfying `pred`.
 * @param output_false Start of the output range for the other elements.
 * @param pred Predicate selecting the output of each element.
 * @returns Ends of the two output ranges, in parameter order.
 */
export function partition_copy<
  Range extends Array<any> | IForwardContainer<any>,
  OutputIterator1 extends Writeonly<
    IForwardIterator<IForwardContainer.ValueType<Range>, OutputIterator1>
  >,
  OutputIterator2 extends Writeonly<
    IForwardIterator<IForwardContainer.ValueType<Range>, OutputIterator2>
  >,
>(
  range: Range,
  output_true: OutputIterator1,
  output_false: OutputIterator2,
  pred: UnaryPredicator<IForwardContainer.ValueType<Range>>,
): Pair<OutputIterator1, OutputIterator2> {
  return base.partition_copy(
    begin(range),
    end(range),
    output_true,
    output_false,
    pred,
  );
}
