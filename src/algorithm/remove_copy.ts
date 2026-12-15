//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { equal_to } from "../functional/equal_to";
import { Writeonly } from "../internal/functional/Writeonly";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { remove_copy_if } from "./remove_copy_if";

/**
 * Copy the elements of `[first, last)` not equal to `val` to the output.
 *
 * Elements compare with {@link equal_to}. The output range must not overlap
 * the input.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param output Start of the output range.
 * @param val Value of the elements to skip.
 * @returns The end of the output range.
 */
export function remove_copy<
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
  val: IPointer.ValueType<InputIterator>,
): OutputIterator {
  return remove_copy_if(first, last, output, (elem) => equal_to(elem, val));
}
