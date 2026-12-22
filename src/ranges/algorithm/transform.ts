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
 * guarantee. Stops at the end of the shorter range. `std::ranges::transform`
 * also returns the positions where it stops in both input ranges. `result` may
 * be the start of either input.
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

  const [range2, output, op]: [
    first: Range2,
    result: OutputIterator,
    op: BinaryOperatorInferrer<Range1, Range2, OutputIterator>,
  ] = args;
  let first1: IForwardContainer.IteratorType<Range1> = begin(range1);
  let first2: IForwardContainer.IteratorType<Range2> = begin(range2);
  const last1: IForwardContainer.IteratorType<Range1> = end(range1);
  const last2: IForwardContainer.IteratorType<Range2> = end(range2);

  let result: OutputIterator = output;
  while (!first1.equals(last1) && !first2.equals(last2)) {
    result.value = op(first1.value, first2.value);
    first1 = first1.next();
    first2 = first2.next();
    result = result.next();
  }
  return result;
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
