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
 * Assign `val` to the `n` elements starting at `first`.
 *
 * The range must hold at least `n` elements from `first`, unless `first` is
 * an insert iterator. A nonpositive `n` assigns nothing.
 *
 * @param first Start of the range.
 * @param n Number of elements to assign.
 * @param val Value to assign.
 * @returns Position after the last assigned element, or `first` when `n` is
 * nonpositive.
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
