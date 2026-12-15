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
 * Copy matching and nonmatching elements to separate destinations, preserving
 * their order within each destination.
 *
 * @param range Input range.
 * @param output_true Start of the output for matching elements.
 * @param output_false Start of the output for nonmatching elements.
 * @param pred Predicate selecting the elements in the first partition.
 *
 * @returns A pair containing the end of the matching output and the end of the
 * nonmatching output.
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
