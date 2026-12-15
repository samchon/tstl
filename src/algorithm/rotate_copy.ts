//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { Writeonly } from "../internal/functional/Writeonly";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { copy } from "./copy";

/**
 * Copy the elements from `middle` to the end, then copy the elements before
 * `middle`.
 *
 * @param first Start of the range.
 * @param middle Original position of the element that will come first.
 * @param last Exclusive end of the range.
 * @param output Iterator to the start of the destination.
 *
 * @returns The iterator immediately after the last value written.
 */
export function rotate_copy<
  ForwardIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<ForwardIterator>, ForwardIterator>
  >,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<ForwardIterator>, OutputIterator>
  >,
>(
  first: ForwardIterator,
  middle: ForwardIterator,
  last: ForwardIterator,
  output: OutputIterator,
): OutputIterator {
  output = copy(middle, last, output);
  return copy(first, middle, output);
}
