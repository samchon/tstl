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
 * Write the result of `op` for each element of `[first, last)` to the output.
 *
 * Applies `op` to the elements in order, which `std::transform` does not
 * guarantee. `result` may equal `first`.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param result Start of the output range.
 * @param op Operation applied to each element.
 * @returns End of the output range.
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
 * Combine corresponding elements of two ranges with `op` into the output.
 *
 * Applies `op` to the pairs in order, which `std::transform` does not
 * guarantee. The second range must hold at least as many elements as
 * `[first1, last1)`. `result` may equal `first1` or `first2`.
 *
 * @param first1 Start of the first range.
 * @param last1 End of the first range.
 * @param first2 Start of the second range.
 * @param result Start of the output range.
 * @param op Operation applied to each pair, taking the element of the first
 * range first.
 * @returns End of the output range.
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

/**
 * Unary operation mapping an input element to an output element.
 */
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

/**
 * Binary operation mapping a pair of input elements to an output element.
 */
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

/**
 * Write the result of `op` for each element of `[first, last)` to the output.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param result Start of the output range.
 * @param op Operation applied to each element.
 * @returns End of the output range.
 */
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

/**
 * Combine corresponding elements with `binary_op` into the output.
 *
 * @param first1 Start of the first range.
 * @param last1 End of the first range.
 * @param first2 Start of the second range, at least as long as the first.
 * @param result Start of the output range.
 * @param binary_op Operation applied to each pair.
 * @returns End of the output range.
 */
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
