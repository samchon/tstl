//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { Writeonly } from "../internal/functional/Writeonly";
import { IBidirectionalIterator } from "../iterator/IBidirectionalIterator";

/**
 * Copy `[first, last)` by writing from the end of the destination toward its
 * beginning. Use this direction for overlapping ranges when the destination
 * ends at or after `last`. The destination must provide enough writable
 * positions before `output`.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param output Exclusive end of the destination range.
 *
 * @returns The beginning of the copied range. Returns `output` when the
 * input range is empty.
 */
export function copy_backward<
  InputIterator extends Readonly<
    IBidirectionalIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
  OutputIterator extends Writeonly<
    IBidirectionalIterator<IPointer.ValueType<InputIterator>, OutputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  output: OutputIterator,
): OutputIterator {
  while (!last.equals(first)) {
    last = last.prev();
    output = output.prev();

    output.value = last.value;
  }
  return output;
}
