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
 * Finds where `value` belongs, never above `topPosition`, then moves each
 * parent on the way down by one level. A comparison that throws leaves the
 * heap unchanged.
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
  let target: number = position;
  while (
    target > topPosition &&
    comp(first.advance((target - 1) >> 1).value, value)
  )
    target = (target - 1) >> 1;

  while (position !== target) {
    const parentPosition: number = (position - 1) >> 1;
    first.advance(position).value = first.advance(parentPosition).value;
    position = parentPosition;
  }
  first.advance(target).value = value;
}
