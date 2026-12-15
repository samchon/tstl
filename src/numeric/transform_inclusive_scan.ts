//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { Operator } from "../internal/functional/Operator";
import { Transformer } from "../internal/functional/Transformer";
import { Writeonly } from "../internal/functional/Writeonly";
import { IForwardIterator } from "../iterator/IForwardIterator";

/**
 * Write the inclusive prefix sums of the transformed `[first, last)`.
 *
 * The `i`th output, counting from `0`, combines the first `i + 1` transformed
 * elements from left to right, after `unary(init)` when `init` is given.
 * C++ `std::transform_inclusive_scan` combines `init` itself and never passes
 * it to the unary operation. `output` may equal `first`.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param output Start of the output range.
 * @param binary Binary operation combining the running sum with the next
 * transformed element.
 * @param unary Unary operation transforming each element and `init`.
 * @param init Initial value, transformed by `unary` before use. When omitted,
 * the first output is the first transformed element.
 * @returns End of the output range.
 */
export function transform_inclusive_scan<
  InputIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<OutputIterator>, OutputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  output: OutputIterator,
  binary: Operator<OutputIterator, OutputIterator>,
  unary: Transformer<InputIterator, OutputIterator>,
  init?: IPointer.ValueType<InputIterator>,
): OutputIterator {
  if (first.equals(last)) return output;

  let sum: IPointer.ValueType<OutputIterator> =
    init === undefined
      ? unary(first.value)
      : binary(unary(init), unary(first.value));
  output.value = sum;
  output = output.next();

  for (first = first.next(); !first.equals(last); first = first.next()) {
    sum = binary(sum, unary(first.value));
    output.value = sum;
    output = output.next();
  }
  return output;
}
