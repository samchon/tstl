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
import { remove_if } from "./remove_if";

/**
 * Remove the elements of `[first, last)` equal to `val`.
 *
 * Elements compare with {@link equal_to}. The kept elements move to the front
 * in their original order. The elements from the returned position to `last`
 * keep their former values, which C++ leaves unspecified. The container keeps
 * its size; erase from the returned position to `last` to shrink it.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param val Value of the elements to remove.
 * @returns End of the kept elements.
 */
export function remove<
  InputIterator extends General<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  val: IPointer.ValueType<InputIterator>,
): InputIterator {
  return remove_if(first, last, (elem) => equal_to(elem, val));
}
