//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { less } from "../functional/less";
import { _Adjust_heap } from "../internal/algorithm/_Adjust_heap";
import { Comparator } from "../internal/functional/Comparator";
import { General } from "../internal/functional/General";
import { IRandomAccessIterator } from "../iterator/IRandomAccessIterator";
import { distance } from "../iterator/distance";

// Ported from EASTL heap.h: https://github.com/electronicarts/EASTL/blob/master/include/EASTL/heap.h
/**
 * Move the root of a nonempty heap to the last position and restore heap order
 * in the remaining prefix.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 */
export function pop_heap<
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
  const bottom: RandomAccessIterator = last.prev();
  const temp: IPointer.ValueType<RandomAccessIterator> = bottom.value;

  bottom.value = first.value;
  _Adjust_heap(first, 0, distance(first, last) - 1, 0, temp, comp);
}
