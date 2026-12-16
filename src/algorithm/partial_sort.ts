//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { less } from "../functional/less";
import { Comparator } from "../internal/functional/Comparator";
import { General } from "../internal/functional/General";
import { IRandomAccessIterator } from "../iterator/IRandomAccessIterator";
import { iter_swap } from "./iter_swap";

/**
 * Sort the smallest elements of `[first, last)` into `[first, middle)`.
 *
 * Selects each position of `[first, middle)` in turn: the leftmost smallest
 * element of the rest of the range swaps into it. Equivalent elements may
 * change their relative order. The elements left in `[middle, last)` keep the
 * order those swaps give them.
 *
 * Performs `M * N - M * (M + 1) / 2` comparisons, where N is the length of
 * `[first, last)` and M that of `[first, middle)`. `std::partial_sort`
 * performs `O(N log M)`.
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
  for (let i: RandomAccessIterator = first; !i.equals(middle); i = i.next()) {
    let min: RandomAccessIterator = i;

    for (let j: RandomAccessIterator = i.next(); !j.equals(last); j = j.next())
      if (comp(j.value, min.value)) min = j;

    if (!i.equals(min)) iter_swap(i, min);
  }
}
