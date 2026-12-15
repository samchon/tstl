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
 * Find the first occurrence of `val`.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param val Value to look for.
 *
 * @returns The first matching iterator, or the end of the range.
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
