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
 * Copy elements that are unequal to `val`, preserving their order.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param output Iterator to the start of the destination.
 * @param val Value to exclude.
 *
 * @returns The iterator immediately after the last value written.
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
