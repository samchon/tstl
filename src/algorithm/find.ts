//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { equal_to } from "../functional/equal_to";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { find_if } from "./find_if";

/**
 * Find the first element of `[first, last)` equal to `val`.
 *
 * Elements compare with {@link equal_to}.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param val Value to search for.
 * @returns Position of the first match, or `last` when none exists.
 */
export function find<
  InputIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  val: IPointer.ValueType<InputIterator>,
): InputIterator {
  return find_if(first, last, (elem) => equal_to(elem, val));
}
