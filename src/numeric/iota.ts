//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { General } from "../internal/functional/General";
import { IForwardIterator } from "../iterator/IForwardIterator";

/**
 * Assign consecutive numbers to the elements of `[first, last)`.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param value Number assigned to the first element; each later element
 * receives one more than the element before it.
 */
export function iota<
  ForwardIterator extends General<IForwardIterator<number, ForwardIterator>>,
>(first: ForwardIterator, last: ForwardIterator, value: number): void {
  for (; !first.equals(last); first = first.next()) first.value = value++;
}
