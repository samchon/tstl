//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IPointer } from "../../functional/IPointer";
import { IRandomAccessIterator } from "../../iterator/IRandomAccessIterator";
import { Comparator } from "../functional/Comparator";
import { General } from "../functional/General";

// Ported from EASTL heap.h: https://github.com/electronicarts/EASTL/blob/master/include/EASTL/heap.h
/**
 * Move `value` up from the hole at `position` while its parent precedes it.
 *
 * Each step moves the parent down into the hole. The hole never rises above
 * `topPosition`. `value` is then stored in the hole.
 *
 * @param first Start of the heap.
 * @param topPosition Index of the root of the subheap that holds the hole.
 * @param position Index of the hole.
 * @param value Value to insert.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second.
 * @see EASTL `heap.h`:
 * https://github.com/electronicarts/EASTL/blob/master/include/EASTL/heap.h
 */
export function _Promote_heap<
  RandomAccessIterator extends General<
    IRandomAccessIterator<
      IPointer.ValueType<RandomAccessIterator>,
      RandomAccessIterator
    >
  >,
>(
  first: RandomAccessIterator,
  topPosition: number,
  position: number,
  value: IPointer.ValueType<RandomAccessIterator>,
  comp: Comparator<IPointer.ValueType<RandomAccessIterator>>,
): void {
  for (
    let parentPosition: number = (position - 1) >> 1;
    position > topPosition && comp(first.advance(parentPosition).value, value);
    parentPosition = (position - 1) >> 1
  ) {
    first.advance(position).value = first.advance(parentPosition).value;
    position = parentPosition;
  }
  first.advance(position).value = value;
}
