//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { equal_to } from "../functional/equal_to";
import { General } from "../internal/functional/General";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { replace_if } from "./replace_if";

/**
 * Replace every element of `[first, last)` equal to `old_val` with `new_val`.
 *
 * Elements compare with {@link equal_to}.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param old_val Value of the elements to replace.
 * @param new_val Value to assign.
 */
export function replace<
  InputIterator extends General<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  old_val: IPointer.ValueType<InputIterator>,
  new_val: IPointer.ValueType<InputIterator>,
): void {
  return replace_if(first, last, (elem) => equal_to(elem, old_val), new_val);
}
