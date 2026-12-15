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
 * Assign the same value to the first `n` positions.
 *
 * @param first Start of the range.
 * @param n Number of elements to fill.
 * @param val The value to fill.
 *
 * @returns The iterator immediately after the last position filled.
 */
export function fill_n<
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<OutputIterator>, OutputIterator>
  >,
>(
  first: OutputIterator,
  n: number,
  val: IPointer.ValueType<OutputIterator>,
): OutputIterator {
  for (let i: number = 0; i < n; ++i) {
    first.value = val;
    first = first.next();
  }
  return first;
}
