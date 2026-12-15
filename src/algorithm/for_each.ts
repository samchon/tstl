//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { IForwardIterator } from "../iterator/IForwardIterator";

/**
 * Invoke `fn` for each element in traversal order.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param fn Function invoked for each element.
 *
 * @returns The function that was applied.
 */
export function for_each<
  InputIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
  Func extends (val: IPointer.ValueType<InputIterator>) => any,
>(first: InputIterator, last: InputIterator, fn: Func): Func {
  for (let it: InputIterator = first; !it.equals(last); it = it.next())
    fn(it.value);

  return fn;
}
