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
import { make_heap } from "./make_heap";
import { sort_heap } from "./sort_heap";

/**
 * Sort the smallest elements of `[first, last)` into `[first, middle)`.
 *
 * Equivalent elements may change their relative order. The elements left in
 * `[middle, last)` are in unspecified order.
 *
 * Performs `O(N log M)` comparisons, where N is the length of `[first, last)`
 * and M that of `[first, middle)`.
 *
 * @param first Start of the range.
 * @param middle End of the part to sort.
 * @param last End of the range.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 */
export function partial_sort<
  RandomAccessIterator extends General<
    IRandomAccessIterator<
      IPointer.ValueType<RandomAccessIterator>,
      RandomAccessIterator
    >
  >,
>(
  first: RandomAccessIterator,
  middle: RandomAccessIterator,
  last: RandomAccessIterator,
  comp: Comparator<IPointer.ValueType<RandomAccessIterator>> = less,
): void {
  const heapSize: number = distance(first, middle);
  if (heapSize === 0) return;

  // KEEP THE SMALLEST ELEMENTS SEEN SO FAR IN A HEAP, GREATEST FIRST
  make_heap(first, middle, comp);
  for (let it: RandomAccessIterator = middle; !it.equals(last); it = it.next())
    if (comp(it.value, first.value)) {
      const top: IPointer.ValueType<RandomAccessIterator> = first.value;
      _Adjust_heap(first, heapSize, 0, it.value, comp);
      it.value = top;
    }
  sort_heap(first, middle, comp);
}
