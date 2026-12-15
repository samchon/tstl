//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { less } from "../functional/less";
import { _Promote_heap } from "../internal/algorithm/_Promote_heap";
import { Comparator } from "../internal/functional/Comparator";
import { General } from "../internal/functional/General";
import { IRandomAccessIterator } from "../iterator/IRandomAccessIterator";
import { distance } from "../iterator/distance";

// Ported from EASTL heap.h: https://github.com/electronicarts/EASTL/blob/master/include/EASTL/heap.h
/**
 * Insert the element at `last - 1` into the heap `[first, last - 1)`.
 *
 * The range must be nonempty, and `[first, last - 1)` must be a heap under
 * `comp`. Afterwards, `[first, last)` is a heap.
 *
 * Performs `O(log N)` comparisons, where N is the length of the range.
 *
 * @param first Start of the range.
 * @param last End of the range, one past the element to insert.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 * @see EASTL `heap.h`:
 * https://github.com/electronicarts/EASTL/blob/master/include/EASTL/heap.h
 */
export function push_heap<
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
  const temp: IPointer.ValueType<RandomAccessIterator> = last.prev().value;
  _Promote_heap(first, 0, distance(first, last) - 1, temp, comp);
}
