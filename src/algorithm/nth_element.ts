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
import { distance } from "../iterator/distance";

/**
 * Rearrange `[first, last)` so that `nth` holds the element a sort puts there.
 *
 * No element of `[nth, last)` precedes an element of `[first, nth)`. The order
 * of the other elements within each of the two parts is unspecified. When `nth`
 * equals `last`, the range is unchanged.
 *
 * Performs `O(N)` comparisons on average and `O(N log N)` at worst with `O(N)`
 * extra storage, where N is the length of the range. When `comp` throws, the
 * range stays unchanged.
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
  _Rearrange(first, last, (items) => _Select(items, target, comp));
}

/**
 * Rearrange an array so that `target` holds the element a sort puts there.
 *
 * @param items Array to rearrange in place.
 * @param target Index whose sorted element to select.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second.
 */
function _Select<T>(items: T[], target: number, comp: Comparator<T>): void {
  let left: number = 0;
  let right: number = items.length;
  let remaining_work: number = 4 * right;
  while (right - left > 1) {
    remaining_work -= right - left;
    if (remaining_work < 0) {
      // Bound partitioning work when consecutive pivots shrink the range
      // slowly.
      _Merge_sort(items, left, right, comp);
      return;
    }

    const [lower, upper]: [number, number] = _Partition(
      items,
      left,
      right,
      comp,
    );
    if (target < lower) right = lower;
    else if (target >= upper) left = upper;
    else return;
  }
}
