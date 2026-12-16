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
 * Write the exclusive prefix sums of the transformed `[first, last)`.
 *
 * The `i`th output, counting from `0`, combines `unary(init)` with the first
 * `i` transformed elements from left to right, so the first output is
 * `unary(init)`. C++ `std::transform_exclusive_scan` starts from `init`
 * itself and never passes it to the unary operation. `output` may equal
 * `first`.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param output Start of the output range.
 * @param init Initial value, transformed by `unary` before use.
 * @param binary Binary operation combining the running sum with the next
 * transformed element.
 * @param unary Unary operation transforming `init` and each element.
 * @returns End of the output range.
 */
export function transform_exclusive_scan<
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
  init: IPointer.ValueType<InputIterator>,
  binary: Operator<OutputIterator, OutputIterator>,
  unary: Transformer<InputIterator, OutputIterator>,
): OutputIterator {
  if (first.equals(last)) return output;

  let previous: IPointer.ValueType<OutputIterator> = unary(first.value);
  let sum: IPointer.ValueType<OutputIterator> = unary(init);
  output.value = sum;
  output = output.next();

  for (first = first.next(); !first.equals(last); first = first.next()) {
    sum = binary(sum, previous);
    previous = unary(first.value);
    output.value = sum;
    output = output.next();
  }
  return output;
}
