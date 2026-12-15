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
 * Copy `[first, last)` to the output rotated to start at `middle`.
 *
 * Copies `[middle, last)`, then `[first, middle)`. `middle` must lie in
 * `[first, last]`. The output range must not overlap the input.
 *
 * @param first Start of the range.
 * @param middle Position of the element to copy first.
 * @param last End of the range.
 * @param output Start of the output range.
 * @returns The end of the output range.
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
