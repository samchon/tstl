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
 * Sort the range in place under `comp`. Equivalent elements can change
 * relative order. Uses `O(N log N)` comparisons for a range of `N` elements.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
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
