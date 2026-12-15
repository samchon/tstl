//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { less } from "../functional/less";
import { _Partition } from "../internal/algorithm/_Partition";
import { Comparator } from "../internal/functional/Comparator";
import { General } from "../internal/functional/General";
import { IRandomAccessIterator } from "../iterator/IRandomAccessIterator";
import { distance } from "../iterator/distance";
import { make_heap } from "./make_heap";
import { sort_heap } from "./sort_heap";

/**
 * Sort `[first, last)` in place.
 *
 * Equivalent elements may change their relative order.
 *
 * Performs `O(N log N)` comparisons, where N is the length of the range.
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
  const length: number = distance(first, last);
  if (length < 2) return;

  _Intro_sort(
    first,
    last,
    length,
    2 * Math.floor(Math.log(length) / Math.LN2),
    comp,
  );
}

/**
 * Sort `[first, last)` by quicksort, switching to heap sort at depth 0.
 *
 * Each level partitions the range around its middle element into the elements
 * preceding it, those equivalent to it and those following it, then recurses
 * on the outer two parts with `depth - 1`.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param length Length of the range.
 * @param depth Number of partition levels left before heap sort takes over.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second.
 */
function _Intro_sort<
  Iterator extends General<
    IRandomAccessIterator<IPointer.ValueType<Iterator>, Iterator>
  >,
>(
  first: Iterator,
  last: Iterator,
  length: number,
  depth: number,
  comp: Comparator<IPointer.ValueType<Iterator>>,
): void {
  if (length < 2) return;
  if (depth === 0) {
    // Heap sort bounds the work even when consecutive pivots split unevenly.
    make_heap(first, last, comp);
    sort_heap(first, last, comp);
    return;
  }

  const [lower, upper]: [number, number] = _Partition(first, 0, length, comp);
  _Intro_sort(first, first.advance(lower), lower, depth - 1, comp);
  _Intro_sort(first.advance(upper), last, length - upper, depth - 1, comp);
}
