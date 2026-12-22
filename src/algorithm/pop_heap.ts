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
 * Move the first element of the heap `[first, last)` to its last position.
 *
 * The range must be a nonempty heap under `comp`. Afterwards,
 * `[first, last - 1)` is a heap.
 *
 * Performs `O(log N)` comparisons, where N is the length of the range.
 *
 * @param first Start of the heap.
 * @param last End of the heap.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 * @see EASTL `heap.h`:
 * https://github.com/electronicarts/EASTL/blob/master/include/EASTL/heap.h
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
  const top: IPointer.ValueType<RandomAccessIterator> = first.value;

  // ADJUST FIRST, SO A COMPARISON THAT THROWS LEAVES THE RANGE UNCHANGED
  _Adjust_heap(first, distance(first, last) - 1, 0, bottom.value, comp);
  bottom.value = top;
}
