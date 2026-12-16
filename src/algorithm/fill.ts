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
 * Assign `val` to every element of `[first, last)`.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param val Value to assign.
 */
export function fill<
  ForwardIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<ForwardIterator>, ForwardIterator>
  >,
>(
  first: ForwardIterator,
  last: ForwardIterator,
  val: IPointer.ValueType<ForwardIterator>,
): void {
  for (; !first.equals(last); first = first.next()) first.value = val;
}
