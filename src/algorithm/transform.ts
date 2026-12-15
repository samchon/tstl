//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { Writeonly } from "../internal/functional/Writeonly";
import { IForwardIterator } from "../iterator/IForwardIterator";

/**
 * Apply a unary transformation to each input element and write the results in
 * traversal order.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param result Iterator to the start of the destination.
 * @param op Unary transformation.
 *
 * @returns The iterator immediately after the last value written.
 */
export function transform<
  InputIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<OutputIterator>, OutputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  result: OutputIterator,
  op: UnaryOperatorInferrer<InputIterator, OutputIterator>,
): OutputIterator;

/**
 * Apply a binary transformation to corresponding input pairs and write the
 * results in traversal order.
 *
 * @param first1 Start of the first range.
 * @param last1 Exclusive end of the first range.
 * @param first2 Start of the second range, which must contain at least as many
 * elements as the first.
 * @param result Iterator to the start of the destination.
 * @param op Binary transformation.
 *
 * @returns The iterator immediately after the last value written.
 */
export function transform<
  InputIterator1 extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator1>, InputIterator1>
  >,
  InputIterator2 extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator2>, InputIterator2>
  >,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<OutputIterator>, OutputIterator>
  >,
>(
  first1: InputIterator1,
  last1: InputIterator1,
  first2: InputIterator2,
  result: OutputIterator,
  op: BinaryOperatorInferrer<InputIterator1, InputIterator2, OutputIterator>,
): OutputIterator;

export function transform<
  InputIterator1 extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator1>, InputIterator1>
  >,
  InputIterator2 extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator2>, InputIterator2>
  >,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<OutputIterator>, OutputIterator>
  >,
>(
  ...args:
    | [
        first: InputIterator1,
        last: InputIterator1,
        result: OutputIterator,
        op: UnaryOperatorInferrer<InputIterator1, OutputIterator>,
      ]
    | [
        first1: InputIterator1,
        last1: InputIterator1,
        first2: InputIterator2,
        result: OutputIterator,
        op: BinaryOperatorInferrer<
          InputIterator1,
          InputIterator2,
          OutputIterator
        >,
      ]
): OutputIterator {
  if (args.length === 4) return _Unary_transform(...args);
  else return _Binary_transform(...args);
}

type UnaryOperatorInferrer<
  InputIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<OutputIterator>, OutputIterator>
  >,
> = (
  val: IPointer.ValueType<InputIterator>,
) => IPointer.ValueType<OutputIterator>;

type BinaryOperatorInferrer<
  InputIterator1 extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator1>, InputIterator1>
  >,
  InputIterator2 extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator2>, InputIterator2>
  >,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<OutputIterator>, OutputIterator>
  >,
> = (
  x: IPointer.ValueType<InputIterator1>,
  y: IPointer.ValueType<InputIterator2>,
) => IPointer.ValueType<OutputIterator>;

function _Unary_transform<
  InputIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<OutputIterator>, OutputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  result: OutputIterator,
  op: UnaryOperatorInferrer<InputIterator, OutputIterator>,
): OutputIterator {
  for (; !first.equals(last); first = first.next()) {
    result.value = op(first.value);
    result = result.next();
  }
  return result;
}

function _Binary_transform<
  InputIterator1 extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator1>, InputIterator1>
  >,
  InputIterator2 extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator2>, InputIterator2>
  >,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<OutputIterator>, OutputIterator>
  >,
>(
  first1: InputIterator1,
  last1: InputIterator1,
  first2: InputIterator2,
  result: OutputIterator,
  binary_op: BinaryOperatorInferrer<
    InputIterator1,
    InputIterator2,
    OutputIterator
  >,
): OutputIterator {
  while (!first1.equals(last1)) {
    result.value = binary_op(first1.value, first2.value);

    first1 = first1.next();
    first2 = first2.next();
    result = result.next();
  }
  return result;
}
