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
 * Copy the elements of `[first, last)` to the output range in order.
 *
 * `output` must not lie in `[first, last)`.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param output Start of the output range.
 * @returns End of the output range.
 */
export function copy<
  InputIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, OutputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  output: OutputIterator,
): OutputIterator {
  for (; !first.equals(last); first = first.next()) {
    output.value = first.value;
    output = output.next();
  }
  return output;
}
