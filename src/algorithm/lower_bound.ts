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
 * Find the first element of a sorted range that does not precede `val`.
 *
 * The range must be partitioned by `comp(element, val)`, as a range sorted
 * under `comp` is.
 *
 * Performs `O(log N)` comparisons, where N is the length of the range. Moves an
 * iterator that is not random-access `O(N)` times.
 *
 * @param first Start of the sorted range.
 * @param last End of the sorted range.
 * @param val Value to search for.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 * @returns Position of that element, or `last` when every element precedes
 * `val`.
 */
export function lower_bound<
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

    if (comp(it.value, val)) {
      first = it.next();
      count -= step + 1;
    } else count = step;
  }
  return first;
}
