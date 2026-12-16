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

/**
 * Find the greatest element of `[first, last)` under `comp`.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 * @returns Position of the first greatest element, or `last` when the range is
 * empty.
 */
export function max_element<
  ForwardIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<ForwardIterator>, ForwardIterator>
  >,
>(
  first: ForwardIterator,
  last: ForwardIterator,
  comp: Comparator<IPointer.ValueType<ForwardIterator>> = less,
): ForwardIterator {
  if (first.equals(last)) return last;

  let largest: ForwardIterator = first;
  first = first.next();

  for (; !first.equals(last); first = first.next())
    if (comp(largest.value, first.value)) largest = first;

  return largest;
}
