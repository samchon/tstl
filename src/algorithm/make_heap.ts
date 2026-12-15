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
 * Rearrange `[first, last)` into a heap under `comp`.
 *
 * With the default {@link less}, the heap is a max-heap.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 * @see EASTL `heap.h`:
 * https://github.com/electronicarts/EASTL/blob/master/include/EASTL/heap.h
 */
export function make_heap<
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
  const heapSize: number = distance(first, last);
  if (heapSize < 2) return;

  let parentPosition: number = ((heapSize - 2) >> 1) + 1;
  do {
    const temp: IPointer.ValueType<RandomAccessIterator> = first.advance(
      --parentPosition,
    ).value;
    _Adjust_heap(first, parentPosition, heapSize, parentPosition, temp, comp);
  } while (parentPosition !== 0);
}
