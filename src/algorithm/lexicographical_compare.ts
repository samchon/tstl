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
 * Compare two ranges lexicographically. A proper prefix precedes the longer
 * range.
 *
 * @param first1 Start of the first range.
 * @param last1 Exclusive end of the first range.
 * @param first2 Start of the second range.
 * @param last2 Exclusive end of the second range.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 *
 * @returns Whether the first range precedes the second.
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
