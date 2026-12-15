//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { less } from "../functional/less";
import { Comparator } from "../internal/functional/Comparator";
import { General } from "../internal/functional/General";
import { IRandomAccessIterator } from "../iterator/IRandomAccessIterator";
import { distance } from "../iterator/distance";
import { pop_heap } from "./pop_heap";

// Ported from EASTL heap.h: https://github.com/electronicarts/EASTL/blob/master/include/EASTL/heap.h
/**
 * Sort an existing heap in place under the same ordering used to build it.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 */
export function sort_heap<
  RandomAccessIterator extends General<
    IRandomAccessIterator<
      IPointer.ValueType<RandomAccessIterator>,
      RandomAccessIterator
    >
  >,
>(
  first: RandomAccessIterator,
  last: RandomAccessIterator,
  comp: Comparator<IPointer.ValueType<RandomAccessIterator>> = less,
): void {
  for (; distance(first, last) > 1; last = last.prev())
    pop_heap(first, last, comp);
}
