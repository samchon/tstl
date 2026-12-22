//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { IForwardIterator } from "./IForwardIterator";
import { IRandomAccessIterator } from "./IRandomAccessIterator";

/**
 * Count the increments from `first` to `last`.
 *
 * Takes constant time when `first` has `index()`, and the result is negative
 * when `last` precedes `first`. Otherwise `last` must be reachable from
 * `first`.
 *
 * @param first Start of the range.
 * @param last End of the range.
 */
export function distance<
  InputIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
>(first: InputIterator, last: InputIterator): number;

export function distance<
  InputIterator extends Readonly<
    IRandomAccessIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
>(first: InputIterator, last: InputIterator): number {
  if (typeof first.index === "function")
    return _Distance_via_index(first, last);

  let ret: number = 0;
  for (; !first.equals(last); first = first.next()) ++ret;

  return ret;
}

/**
 * Compute the distance between random-access iterators from their indexes.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @returns `last.index() - first.index()`, negated when `first` has `base()`
 * as a reverse iterator does.
 */
function _Distance_via_index<
  RandomAccessIterator extends IRandomAccessIterator<
    IPointer.ValueType<RandomAccessIterator>,
    RandomAccessIterator
  >,
>(first: RandomAccessIterator, last: RandomAccessIterator): number {
  const x: number = first.index();
  const y: number = last.index();

  if ("base" in first && typeof first.base === "function") return x - y;
  else return y - x;
}
