//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { Writeonly } from "../internal/functional/Writeonly";
import { IForwardIterator } from "../iterator/IForwardIterator";

/**
 * Copy `[first, last)` in traversal order. The destination must have room
 * for the copied elements or accept inserts. If the ranges overlap, copy
 * forward only when the destination begins at or before `first`.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param output Iterator to the start of the destination.
 *
 * @returns The iterator immediately after the last value written.
 */
export function copy<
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
): OutputIterator {
  for (; !first.equals(last); first = first.next()) {
    output.value = first.value;
    output = output.next();
  }
  return output;
}
