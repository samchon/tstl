//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { General } from "../internal/functional/General";
import { IForwardIterator } from "../iterator/IForwardIterator";

export function iota<
  ForwardIterator extends General<IForwardIterator<number, ForwardIterator>>,
>(first: ForwardIterator, last: ForwardIterator, value: number): void {
  for (; !first.equals(last); first = first.next()) first.value = value++;
}
