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
 * Compact elements that are unequal to `val` in place, preserving their order.
 * Erase the trailing range separately if the container should shrink.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param val Value to exclude.
 *
 * @returns The new logical end of the retained elements.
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
