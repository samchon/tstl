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
import { stable_sort } from "./stable_sort";

/**
 * Rearrange `[first, last)` so that `nth` holds the element a sort puts there.
 *
 * No element of `[nth, last)` precedes an element of `[first, nth)`. The order
 * of the other elements within each of the two parts is unspecified. When `nth`
 * equals `last`, the range is unchanged.
 *
 * Performs `O(N log N)` comparisons with `O(N)` extra storage, where N is the
 * length of the range. `std::nth_element` performs `O(N)` comparisons on
 * average.
 *
 * @param first Start of the range.
 * @param nth Position whose sorted element to select.
 * @param last End of the range.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 */
export function nth_element<
  RandomAccessIterator extends General<
    IRandomAccessIterator<
      IPointer.ValueType<RandomAccessIterator>,
      RandomAccessIterator
    >
  >,
>(
  first: RandomAccessIterator,
  nth: RandomAccessIterator,
  last: RandomAccessIterator,
  comp: Comparator<IPointer.ValueType<RandomAccessIterator>> = less,
): void {
  if (nth.equals(last)) return;

  const target: number = distance(first, nth);
  let left: number = 0;
  let right: number = distance(first, last);
  let remaining_work: number = 4 * right;
  while (right - left > 1) {
    const length: number = right - left;
    remaining_work -= length;
    if (remaining_work < 0) {
      // Bound partitioning work when consecutive pivots shrink the range
      // slowly.
      stable_sort(first.advance(left), first.advance(right), comp);
      return;
    }

    const [lower, upper]: [number, number] = _Partition(
      first,
      left,
      right,
      comp,
    );
    if (target < lower) right = lower;
    else if (target >= upper) left = upper;
    else return;
  }
}
