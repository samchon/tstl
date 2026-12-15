//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { less } from "../functional/less";
import { BinaryPredicator } from "../internal/functional/BinaryPredicator";
import { IForwardIterator } from "../iterator/IForwardIterator";

/**
 * Test whether `[first1, last1)` lexicographically precedes `[first2, last2)`.
 *
 * The first pair of corresponding elements in which one precedes the other
 * decides the result. When one range is a proper prefix of the other, the
 * shorter one precedes.
 *
 * @param first1 Start of the first range.
 * @param last1 End of the first range.
 * @param first2 Start of the second range.
 * @param last2 End of the second range.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 */
export function lexicographical_compare<
  Iterator1 extends Readonly<
    IForwardIterator<IPointer.ValueType<Iterator1>, Iterator1>
  >,
  Iterator2 extends Readonly<
    IForwardIterator<IPointer.ValueType<Iterator1>, Iterator2>
  >,
>(
  first1: Iterator1,
  last1: Iterator1,
  first2: Iterator2,
  last2: Iterator2,
  comp: BinaryPredicator<IPointer.ValueType<Iterator1>> = less,
): boolean {
  while (!first1.equals(last1))
    if (first2.equals(last2) || comp(first2.value, first1.value)) return false;
    else if (comp(first1.value, first2.value)) return true;
    else {
      first1 = first1.next();
      first2 = first2.next();
    }

  return !first2.equals(last2);
}
