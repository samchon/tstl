//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { less } from "../functional/less";
import { Comparator } from "../internal/functional/Comparator";
import { IRandomAccessIterator } from "../iterator/IRandomAccessIterator";
import { advance } from "../iterator/advance";

// Ported from EASTL heap.h: https://github.com/electronicarts/EASTL/blob/master/include/EASTL/heap.h
/**
 * Find the end of the longest prefix that is a heap under `comp`.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 *
 * @returns The end of the heap prefix, or the end of the range when it is a
 * heap.
 */
export function is_heap_until<
  RandomAccessIterator extends Readonly<
    IRandomAccessIterator<
      IPointer.ValueType<RandomAccessIterator>,
      RandomAccessIterator
    >
  >,
>(
  first: RandomAccessIterator,
  last: RandomAccessIterator,
  comp: Comparator<IPointer.ValueType<RandomAccessIterator>> = less,
): RandomAccessIterator {
  let counter: number = 0;
  for (
    let child = first.next();
    _Comp_it(child, last.index());
    child = child.next(), counter ^= 1
  ) {
    if (comp(first.value, child.value)) return child;
    first = advance(first, counter);
  }
  return last;
}

function _Comp_it(x: any, y: any): boolean {
  if (x.base instanceof Function) return y < x;
  else return x < y;
}
