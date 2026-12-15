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
 * Copy the range, substituting `new_val` for each element equal to `old_val`.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param output Iterator to the start of the destination.
 * @param old_val Value to replace.
 * @param new_val Replacement value.
 *
 * @returns The iterator immediately after the last value written.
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
