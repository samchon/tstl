//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { less } from "../functional/less";
import { _Merge_sort } from "../internal/algorithm/_Merge_sort";
import { _Rearrange } from "../internal/algorithm/_Rearrange";
import { Comparator } from "../internal/functional/Comparator";
import { General } from "../internal/functional/General";
import { IRandomAccessIterator } from "../iterator/IRandomAccessIterator";

/**
 * Sort `[first, last)`, keeping the order of equivalent elements.
 *
 * Performs at most `N * log2(N)` comparisons with `O(N)` extra storage, where N
 * is the length of the range, and `N - 1` when the range is already sorted.
 * When `comp` throws, the range stays unchanged.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 */
export function stable_sort<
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
  _Rearrange(first, last, (items) => _Merge_sort(items, 0, items.length, comp));
}
