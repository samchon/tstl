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
 * @param first Start of the sorted range.
 * @param last Exclusive end of the sorted range.
 * @param val Value to look for.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 *
 * @returns Whether an equivalent element exists.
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
