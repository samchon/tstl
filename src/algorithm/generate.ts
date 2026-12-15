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
 * Assign successive results of `gen()` to the range in traversal order.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param gen Function invoked once for each assigned element.
 */
export function generate<
  ForwardIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<ForwardIterator>, ForwardIterator>
  >,
>(
  first: ForwardIterator,
  last: ForwardIterator,
  gen: () => IPointer.ValueType<ForwardIterator>,
): void {
  for (; !first.equals(last); first = first.next()) first.value = gen();
}
