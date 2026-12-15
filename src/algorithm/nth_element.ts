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
 * Partition the range so that `nth` holds the element it would have after
 * sorting. No element after `nth` precedes an element before it. Passing the
 * end as `nth` leaves the range unchanged.
 *
 * @param first Start of the range.
 * @param nth Position to select. Use the end iterator to leave the range
 * unchanged.
 * @param last Exclusive end of the range.
 * @param comp Strict ordering predicate. Return `true` when the first argument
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
      // Bound partitioning work when consecutive pivots shrink the range slowly.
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
