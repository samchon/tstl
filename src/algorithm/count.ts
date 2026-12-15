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
 * Count the elements of `[first, last)` equal to `val`.
 *
 * Elements compare with {@link equal_to}.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param val Value to count.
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
