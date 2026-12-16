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
 * Test whether sorted `[first1, last1)` includes sorted `[first2, last2)`.
 *
 * Both ranges must be sorted under `comp`. The result is `true` when, for each
 * value equivalent to k elements of the second range, at least k elements of
 * the first range are equivalent to it. An empty second range is always
 * included.
 *
 * @param first1 Start of the first sorted range.
 * @param last1 End of the first sorted range.
 * @param first2 Start of the second sorted range.
 * @param last2 End of the second sorted range.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 */
export function includes<
  InputIterator1 extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator1>, InputIterator1>
  >,
  InputIterator2 extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator1>, InputIterator2>
  >,
>(
  first1: InputIterator1,
  last1: InputIterator1,
  first2: InputIterator2,
  last2: InputIterator2,
  comp: Comparator<IPointer.ValueType<InputIterator1>> = less,
): boolean {
  while (!first2.equals(last2)) {
    if (first1.equals(last1) || comp(first2.value, first1.value)) return false;
    else if (!comp(first1.value, first2.value)) first2 = first2.next();

    first1 = first1.next();
  }

  return true;
}
