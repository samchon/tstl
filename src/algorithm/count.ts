//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { equal_to } from "../functional/equal_to";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { count_if } from "./count_if";

/**
 * Count the elements equal to `val`.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param val The value to count.
 *
 * @returns The number of matching elements.
 */
export function count<
  InputIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  val: IPointer.ValueType<InputIterator>,
): number {
  return count_if(first, last, (elem) => equal_to(elem, val));
}
