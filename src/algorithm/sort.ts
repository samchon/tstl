//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { less } from "../functional/less";
import { _Merge_sort } from "../internal/algorithm/_Merge_sort";
import { _Partition } from "../internal/algorithm/_Partition";
import { _Rearrange } from "../internal/algorithm/_Rearrange";
import { Comparator } from "../internal/functional/Comparator";
import { General } from "../internal/functional/General";
import { IRandomAccessIterator } from "../iterator/IRandomAccessIterator";

/**
 * Sort `[first, last)` in place.
 *
 * Equivalent elements may change their relative order.
 *
 * Performs `O(N log N)` comparisons with `O(N)` extra storage, where N is the
 * length of the range. When `comp` throws, the range stays unchanged.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 * @see Musser, "Introspective Sorting and Selection Algorithms", Software:
 * Practice and Experience 27(8), 1997.
 */
export function sort<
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
  _Rearrange(first, last, (items) => {
    const depth: number = 2 * Math.floor(Math.log(items.length) / Math.LN2);
    _Intro_sort(items, 0, items.length, depth, comp);
  });
}

/**
 * Sort `[left, right)` by quicksort, switching to merge sort at depth 0.
 *
 * Each level partitions the range around its middle element into the elements
 * preceding it, those equivalent to it and those following it, then recurses
 * on the outer two parts with `depth - 1`.
 *
 * @param items Array to sort in place.
 * @param left Index of the first element to sort.
 * @param right Index after the last element to sort.
 * @param depth Number of partition levels left before merge sort takes over.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second.
 */
function _Intro_sort<T>(
  items: T[],
  left: number,
  right: number,
  depth: number,
  comp: Comparator<T>,
): void {
  if (right - left < 2) return;
  else if (depth === 0) {
    // MERGE SORT BOUNDS THE WORK WHEN CONSECUTIVE PIVOTS SPLIT UNEVENLY
    _Merge_sort(items, left, right, comp);
    return;
  }

  const [lower, upper]: [number, number] = _Partition(items, left, right, comp);
  _Intro_sort(items, left, lower, depth - 1, comp);
  _Intro_sort(items, upper, right, depth - 1, comp);
}
