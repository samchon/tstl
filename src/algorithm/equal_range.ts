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
 * Find the half-open subrange of a sorted range whose elements are equivalent
 * to `val`.
 *
 * @param first Start of the sorted range.
 * @param last Exclusive end of the sorted range.
 * @param val Value to look for.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 *
 * @returns The lower and upper bounds. They coincide when there is no
 * equivalent element.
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
