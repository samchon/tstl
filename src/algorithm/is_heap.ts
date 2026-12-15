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
import { is_heap_until } from "./is_heap_until";

// Ported from EASTL heap.h: https://github.com/electronicarts/EASTL/blob/master/include/EASTL/heap.h
/**
 * Test whether the entire range satisfies heap order under `comp`.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 *
 * @returns Whether the entire range is a heap.
 */
export function is_heap<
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
): boolean {
  const it: RandomAccessIterator = is_heap_until(first, last, comp);
  return it.equals(last);
}
