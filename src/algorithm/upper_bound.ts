//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { less } from "../functional/less";
import { Comparator } from "../internal/functional/Comparator";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { advance } from "../iterator/advance";
import { distance } from "../iterator/distance";

/**
 * Find the first element of the sorted range `[first, last)` after `val`.
 *
 * The range must be partitioned by `!comp(val, element)`, which a range sorted
 * under `comp` is. Performs O(log N) comparisons, where N is the length of the
 * range.
 *
 * @param first Start of the sorted range.
 * @param last End of the sorted range.
 * @param val Value to bound.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 * @returns The first element `e` with `comp(val, e)`, or `last` when none
 * exists.
 */
export function upper_bound<
  ForwardIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<ForwardIterator>, ForwardIterator>
  >,
>(
  first: ForwardIterator,
  last: ForwardIterator,
  val: IPointer.ValueType<ForwardIterator>,
  comp: Comparator<IPointer.ValueType<ForwardIterator>> = less,
): ForwardIterator {
  let count: number = distance(first, last);

  while (count > 0) {
    const step: number = Math.floor(count / 2);
    const it: ForwardIterator = advance(first, step);

    if (!comp(val, it.value)) {
      first = it.next();
      count -= step + 1;
    } else count = step;
  }
  return first;
}
