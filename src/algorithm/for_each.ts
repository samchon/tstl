//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { IForwardIterator } from "../iterator/IForwardIterator";

/**
 * Apply `fn` to each element of `[first, last)` in order.
 *
 * @template Func Type of `fn`, whose return value is discarded.
 * @param first Start of the range.
 * @param last End of the range.
 * @param fn Function applied to each element.
 * @returns `fn`.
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
