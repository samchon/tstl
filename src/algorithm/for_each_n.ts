//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { IForwardIterator } from "../iterator/IForwardIterator";

/**
 * Invoke `fn` on `n` consecutive elements starting at `first`, in traversal
 * order. There must be at least `n` elements from that position.
 *
 * @param first Start of the range.
 * @param n Number of elements to visit.
 * @param fn Function invoked for each element.
 *
 * @returns The iterator immediately after the visited elements.
 */
export function for_each_n<
  InputIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
  Func extends (val: IPointer.ValueType<InputIterator>) => any,
>(first: InputIterator, n: number, fn: Func): InputIterator {
  for (let i: number = 0; i < n; ++i) {
    fn(first.value);
    first = first.next();
  }
  return first;
}
