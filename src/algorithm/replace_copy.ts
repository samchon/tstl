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
import { replace_copy_if } from "./replace_copy_if";

/**
 * Copy `[first, last)`, writing `new_val` for each element equal to `old_val`.
 *
 * Elements compare with {@link equal_to}. The output range must not overlap
 * the input.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param output Start of the output range.
 * @param old_val Value of the elements to replace.
 * @param new_val Value to write in their place.
 * @returns The end of the output range.
 */
export function replace_copy<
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
  old_val: IPointer.ValueType<InputIterator>,
  new_val: IPointer.ValueType<InputIterator>,
): OutputIterator {
  return replace_copy_if(
    first,
    last,
    output,
    (elem) => equal_to(elem, old_val),
    new_val,
  );
}
