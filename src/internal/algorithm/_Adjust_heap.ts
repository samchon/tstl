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
import { _Promote_heap } from "./_Promote_heap";

// Ported from EASTL heap.h: https://github.com/electronicarts/EASTL/blob/master/include/EASTL/heap.h
/**
 * Fill the hole at `position` of a heap and insert `value`.
 *
 * Moves the hole down to a leaf, filling it at each step with its greater
 * child. Then moves `value` up from the leaf while its parent precedes it,
 * never above `topPosition`, and stores it in the hole.
 *
 * @param first Start of the heap.
 * @param topPosition Index of the root of the subheap that holds the hole.
 * @param heapSize Number of elements in the heap.
 * @param position Index of the hole.
 * @param value Value to insert.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second.
 * @see EASTL `heap.h`:
 * https://github.com/electronicarts/EASTL/blob/master/include/EASTL/heap.h
 */
export function _Adjust_heap<
  RandomAccessIterator extends General<
    IRandomAccessIterator<
      IPointer.ValueType<RandomAccessIterator>,
      RandomAccessIterator
    >
  >,
>(
  first: RandomAccessIterator,
  topPosition: number,
  heapSize: number,
  position: number,
  value: IPointer.ValueType<RandomAccessIterator>,
  comp: Comparator<IPointer.ValueType<RandomAccessIterator>>,
): void {
  let childPosition: number = 2 * position + 2;
  for (; childPosition < heapSize; childPosition = 2 * childPosition + 2) {
    if (
      comp(
        first.advance(childPosition).value,
        first.advance(childPosition - 1).value,
      )
    )
      --childPosition;

    first.advance(position).value = first.advance(childPosition).value;
    position = childPosition;
  }

  if (childPosition === heapSize) {
    first.advance(position).value = first.advance(childPosition - 1).value;
    position = childPosition - 1;
  }
  _Promote_heap(first, topPosition, position, value, comp);
}
