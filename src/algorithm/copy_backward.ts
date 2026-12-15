//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { Writeonly } from "../internal/functional/Writeonly";
import { IBidirectionalIterator } from "../iterator/IBidirectionalIterator";

/**
 * Copy the elements of `[first, last)` to the output range ending at `output`.
 *
 * The assignments run from the last element to the first. `output` must not lie
 * in `(first, last]`.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param output End of the output range.
 * @returns Start of the output range.
 */
export function copy_backward<
  InputIterator extends Readonly<
    IBidirectionalIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
  OutputIterator extends Writeonly<
    IBidirectionalIterator<IPointer.ValueType<InputIterator>, OutputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  output: OutputIterator,
): OutputIterator {
  while (!last.equals(first)) {
    last = last.prev();
    output = output.prev();

    output.value = last.value;
  }
  return output;
}
