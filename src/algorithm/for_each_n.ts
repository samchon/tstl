//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { IForwardIterator } from "../iterator/IForwardIterator";

/**
 * Apply `fn` to the `n` elements starting at `first`, in order.
 *
 * The range must hold at least `n` elements from `first`. A nonpositive `n`
 * visits no element, where C++ leaves a negative `n` undefined.
 *
 * @template Func Type of `fn`, whose return value is discarded.
 * @param first Start of the range.
 * @param n Number of elements to visit.
 * @param fn Function applied to each element.
 * @returns Position after the last visited element, or `first` when `n` is
 * nonpositive.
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
