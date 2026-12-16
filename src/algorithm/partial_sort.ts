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

// Ported from libc++ __partial_sort_impl (Apache-2.0 WITH LLVM-exception):
// https://github.com/llvm/llvm-project/blob/main/libcxx/include/__algorithm/partial_sort.h
/**
 * Sort the smallest elements of `[first, last)` into `[first, middle)`.
 *
 * Equivalent elements may change their relative order. The order of the
 * elements left in `[middle, last)` is unspecified.
 *
 * Performs `O(N log max(M, 2))` comparisons, where N is the length of
 * `[first, last)` and M that of `[first, middle)`.
 *
 * @param first Start of the range.
 * @param middle End of the part to sort.
 * @param last End of the range.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 * @see libc++ `partial_sort.h`:
 * https://github.com/llvm/llvm-project/blob/main/libcxx/include/__algorithm/partial_sort.h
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
  // KEEP THE SMALLEST ELEMENTS IN A HEAP WITH THE LARGEST ON TOP
  make_heap(first, middle, comp);
  const length: number = distance(first, middle);
  for (let it: RandomAccessIterator = middle; !it.equals(last); it = it.next())
    if (comp(it.value, first.value)) {
      const value: IPointer.ValueType<RandomAccessIterator> = it.value;
      it.value = first.value;
      _Adjust_heap(first, 0, length, 0, value, comp);
    }
  sort_heap(first, middle, comp);
}
