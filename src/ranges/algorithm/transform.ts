//================================================================

/**
 * @packageDocumentation
 * @module std.ranges
 */
//================================================================
import * as base from "../../algorithm/transform";
import { IPointer } from "../../functional/IPointer";
import { Writeonly } from "../../internal/functional/Writeonly";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { begin } from "../../iterator/begin";
import { end } from "../../iterator/end";
import { IForwardContainer } from "../container/IForwardContainer";

/**
 * Apply a unary transformation to each input element and write the results in
 * traversal order.
 *
 * @param range Input range.
 * @param result Iterator to the start of the destination.
 * @param op Unary transformation.
 *
 * @returns The iterator immediately after the last value written.
 */
export function transform<
  Range extends Array<any> | IForwardContainer<any>,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<OutputIterator>, OutputIterator>
  >,
>(
  range: Range,
  result: OutputIterator,
  op: UnaryOperatorInferrer<Range, OutputIterator>,
): OutputIterator;

/**
 * Apply a binary transformation to corresponding input pairs and write the
 * results in traversal order.
 *
 * @param range Input range.
 * @param first Second input range, with at least as many elements as `range`.
 * @param result Iterator to the start of the destination.
 * @param op Binary transformation.
 *
 * @returns The iterator immediately after the last value written.
 */
export function transform<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends Array<any> | IForwardContainer<any>,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<OutputIterator>, OutputIterator>
  >,
>(
  range: Range1,
  first: Range2,
  result: OutputIterator,
  op: BinaryOperatorInferrer<Range1, Range2, OutputIterator>,
): OutputIterator;

export function transform<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends Array<any> | IForwardContainer<any>,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<OutputIterator>, OutputIterator>
  >,
>(
  range1: Range1,
  ...args:
    | [
        result: OutputIterator,
        op: UnaryOperatorInferrer<Range1, OutputIterator>,
      ]
    | [
        first: Range2,
        result: OutputIterator,
        op: BinaryOperatorInferrer<Range1, Range2, OutputIterator>,
      ]
): OutputIterator {
  if (args.length === 2)
    return base.transform(begin(range1), end(range1), ...args);

  const [first, result, op]: [
    first: Range2,
    result: OutputIterator,
    op: BinaryOperatorInferrer<Range1, Range2, OutputIterator>,
  ] = args;
  return base.transform(begin(range1), end(range1), begin(first), result, op);
}

type UnaryOperatorInferrer<
  Range extends Array<any> | IForwardContainer<any>,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<OutputIterator>, OutputIterator>
  >,
> = (
  val: IForwardContainer.ValueType<Range>,
) => IPointer.ValueType<OutputIterator>;

type BinaryOperatorInferrer<
  Range1 extends Array<any> | IForwardContainer<any>,
  Range2 extends Array<any> | IForwardContainer<any>,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<OutputIterator>, OutputIterator>
  >,
> = (
  x: IForwardContainer.ValueType<Range1>,
  y: IForwardContainer.ValueType<Range2>,
) => IPointer.ValueType<OutputIterator>;
