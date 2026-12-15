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
 * Find the first position where the sorted range's elements do not precede
 * `val`.
 *
 * @param first Start of the sorted range.
 * @param last Exclusive end of the sorted range.
 * @param val Value to look for.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 *
 * @returns The lower bound, or the end of the range.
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
