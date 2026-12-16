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
 * Find the end of the longest sorted prefix of `[first, last)`.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 * @returns Position of the first element that precedes its predecessor, or
 * `last` when the range is sorted.
 */
export function is_sorted_until<
  InputIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  comp: Comparator<IPointer.ValueType<InputIterator>> = less,
): InputIterator {
  if (first.equals(last)) return last;

  for (
    let next: InputIterator = first.next();
    !next.equals(last);
    next = next.next()
  )
    if (comp(next.value, first.value)) return next;
    else first = first.next();

  return last;
}
