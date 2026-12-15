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
import { lower_bound } from "./lower_bound";

/**
 * Test whether a sorted range contains an element equivalent to `val`.
 *
 * The range must be partitioned by `comp(element, val)` and by
 * `!comp(val, element)`, as a range sorted under `comp` is.
 *
 * Performs `O(log N)` comparisons, where N is the length of the range. Moves an
 * iterator that is not random-access `O(N)` times.
 *
 * @param first Start of the sorted range.
 * @param last End of the sorted range.
 * @param val Value to search for.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 */
export function binary_search<
  ForwardIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<ForwardIterator>, ForwardIterator>
  >,
>(
  first: ForwardIterator,
  last: ForwardIterator,
  val: IPointer.ValueType<ForwardIterator>,
  comp: Comparator<IPointer.ValueType<ForwardIterator>> = less,
): boolean {
  first = lower_bound(first, last, val, comp);

  return !first.equals(last) && !comp(val, first.value);
}
