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
 * Measure the distance from `first` to `last` in traversal order. The iterator
 * must be able to reach `last` unless both positions support index-based
 * distance.
 *
 * @param first Starting position.
 * @param last Destination position.
 *
 * @returns The number of steps, or a signed difference when using indexed
 * iterators.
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
  if (first.index instanceof Function) return _Distance_via_index(first, last);

  let ret: number = 0;
  for (; !first.equals(last); first = first.next()) ++ret;

  return ret;
}

function _Distance_via_index<
  RandomAccessIterator extends IRandomAccessIterator<
    IPointer.ValueType<RandomAccessIterator>,
    RandomAccessIterator
  >,
>(first: RandomAccessIterator, last: RandomAccessIterator): number {
  const x: number = first.index();
  const y: number = last.index();

  if ("base" in first && first.base instanceof Function) return x - y;
  else return y - x;
}
