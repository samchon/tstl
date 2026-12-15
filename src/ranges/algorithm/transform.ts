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
 * Write the result of `op` for each element of `range` to the output.
 *
 * Applies `op` to the elements in order, which `std::ranges::transform` does
 * not guarantee. `std::ranges::transform` also returns the end of the input
 * range. `result` may be the start of `range`.
 *
 * @param range Range to transform.
 * @param result Start of the output range.
 * @param op Operation applied to each element.
 * @returns End of the output range.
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
 * Combine corresponding elements of two ranges with `op` into the output.
 *
 * Applies `op` to the pairs in order, which `std::ranges::transform` does not
 * guarantee. `first` must hold at least as many elements as `range`.
 * `std::ranges::transform` stops at the end of the shorter range and also
 * returns the positions where it stops in both input ranges. `result` may be
 * the start of either input.
 *
 * @param range First range.
 * @param first Second range.
 * @param result Start of the output range.
 * @param op Operation applied to each pair, taking the element of `range`
 * first.
 * @returns End of the output range.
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

/**
 * Unary operation mapping an element of a range to an output element.
 */
type UnaryOperatorInferrer<
  Range extends Array<any> | IForwardContainer<any>,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<OutputIterator>, OutputIterator>
  >,
> = (
  val: IForwardContainer.ValueType<Range>,
) => IPointer.ValueType<OutputIterator>;

/**
 * Binary operation mapping elements of two ranges to an output element.
 */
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
