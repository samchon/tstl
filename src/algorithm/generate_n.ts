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
 * Assign the results of `n` successive `gen()` calls starting at `first`.
 *
 * The range must hold at least `n` elements from `first`, unless `first` is
 * an insert iterator. A nonpositive `n` assigns nothing.
 *
 * @param first Start of the range.
 * @param n Number of elements to assign.
 * @param gen Function called once per element.
 * @returns Position after the last assigned element, or `first` when `n` is
 * nonpositive.
 */
export function generate_n<
  ForwardIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<ForwardIterator>, ForwardIterator>
  >,
>(
  first: ForwardIterator,
  n: number,
  gen: () => IPointer.ValueType<ForwardIterator>,
): ForwardIterator {
  while (n-- > 0) {
    first.value = gen();
    first = first.next();
  }
  return first;
}
