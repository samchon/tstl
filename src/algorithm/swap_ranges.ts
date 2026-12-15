//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { General } from "../internal/functional/General";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { iter_swap } from "./iter_swap";

/**
 * Exchange corresponding elements. The second range must contain at least as
 * many elements as the first.
 *
 * @param first1 Start of the first range.
 * @param last1 Exclusive end of the first range.
 * @param first2 Start of the second range, which must contain at least as many
 * elements as the first.
 *
 * @returns The iterator immediately after the last element swapped in the
 * second range.
 */
export function swap_ranges<
  ForwardIterator1 extends General<
    IForwardIterator<IPointer.ValueType<ForwardIterator1>, ForwardIterator1>
  >,
  ForwardIterator2 extends General<
    IForwardIterator<IPointer.ValueType<ForwardIterator1>, ForwardIterator2>
  >,
>(
  first1: ForwardIterator1,
  last1: ForwardIterator1,
  first2: ForwardIterator2,
): ForwardIterator2 {
  for (; !first1.equals(last1); first1 = first1.next()) {
    iter_swap(first1, first2);
    first2 = first2.next();
  }
  return first2;
}
