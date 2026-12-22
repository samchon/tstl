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

/**
 * Fill the hole at `position` of a heap and insert `value`.
 *
 * Sifts bottom-up: follows the greater child from the hole down to a leaf,
 * climbs back while the element on that path precedes `value`, then moves the
 * elements above that position up by one level. A comparison that throws
 * leaves the heap unchanged.
 *
 * @param first Start of the heap.
 * @param heapSize Number of elements in the heap.
 * @param position Index of the hole, the root of the subheap to adjust.
 * @param value Value to insert.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second.
 * @see I. Wegener, "Bottom-up heapsort, a new variant of heapsort beating, on
 * an average, quicksort (if n is not very small)", Theoretical Computer
 * Science 118 (1993), pp. 81-98: https://doi.org/10.1016/0304-3975(93)90364-Y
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
  heapSize: number,
  position: number,
  value: IPointer.ValueType<RandomAccessIterator>,
  comp: Comparator<IPointer.ValueType<RandomAccessIterator>>,
): void {
  // FOLLOW THE GREATER CHILD DOWN TO A LEAF
  let target: number = position;
  for (
    let child: number = 2 * target + 2;
    child <= heapSize;
    child = 2 * target + 2
  )
    target =
      child === heapSize ||
      comp(first.advance(child).value, first.advance(child - 1).value)
        ? child - 1
        : child;

  // CLIMB BACK TO WHERE THE VALUE BELONGS
  while (target > position && comp(first.advance(target).value, value))
    target = (target - 1) >> 1;

  // SHIFT THE PATH ABOVE IT UP BY ONE LEVEL
  let carried: IPointer.ValueType<RandomAccessIterator> = value;
  while (target > position) {
    const slot: RandomAccessIterator = first.advance(target);
    const displaced: IPointer.ValueType<RandomAccessIterator> = slot.value;
    slot.value = carried;
    carried = displaced;
    target = (target - 1) >> 1;
  }
  first.advance(position).value = carried;
}
