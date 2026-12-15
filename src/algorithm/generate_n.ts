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
 * Assign `n` successive results of `gen()` in traversal order.
 *
 * @param first Start of the range.
 * @param n Number of elements to generate.
 * @param gen Function invoked once for each assigned element.
 *
 * @returns The iterator immediately after the last value written.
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
