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
import { Pair } from "../utility/Pair";
import { lower_bound } from "./lower_bound";
import { upper_bound } from "./upper_bound";

/**
 * Find the subrange of a sorted range whose elements are equivalent to `val`.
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
 * @returns The bounds `[first, second)` of the elements equivalent to `val`;
 * they are equal when no such element exists.
 */
export function equal_range<
  ForwardIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<ForwardIterator>, ForwardIterator>
  >,
>(
  first: ForwardIterator,
  last: ForwardIterator,
  val: IPointer.ValueType<ForwardIterator>,
  comp: Comparator<IPointer.ValueType<ForwardIterator>> = less,
): Pair<ForwardIterator, ForwardIterator> {
  first = lower_bound(first, last, val, comp);
  const second: ForwardIterator = upper_bound(first, last, val, comp);

  return new Pair(first, second);
}
