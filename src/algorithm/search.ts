//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { equal_to } from "../functional/equal_to";
import { BinaryPredicator } from "../internal/functional/BinaryPredicator";
import { IForwardIterator } from "../iterator/IForwardIterator";

/**
 * Find the first contiguous occurrence of the second range in the first range.
 *
 * @param first1 Start of the first range.
 * @param last1 Exclusive end of the first range.
 * @param first2 Start of the second range.
 * @param last2 Exclusive end of the second range.
 *
 * @returns The start of the match, or the end of the first range if no match
 * exists.
 */
export function search<
  ForwardIterator1 extends Readonly<
    IForwardIterator<IPointer.ValueType<ForwardIterator1>, ForwardIterator1>
  >,
  ForwardIterator2 extends Readonly<
    IForwardIterator<IPointer.ValueType<ForwardIterator1>, ForwardIterator2>
  >,
>(
  first1: ForwardIterator1,
  last1: ForwardIterator1,
  first2: ForwardIterator2,
  last2: ForwardIterator2,
): ForwardIterator1;

/**
 * Find the first contiguous occurrence of the second range in the first range.
 *
 * @param first1 Start of the first range.
 * @param last1 Exclusive end of the first range.
 * @param first2 Start of the second range.
 * @param last2 Exclusive end of the second range.
 * @param pred Predicate for equivalence.
 *
 * @returns The start of the match, or the end of the first range if no match
 * exists.
 */
export function search<
  ForwardIterator1 extends Readonly<
    IForwardIterator<IPointer.ValueType<ForwardIterator1>, ForwardIterator1>
  >,
  ForwardIterator2 extends Readonly<
    IForwardIterator<IPointer.ValueType<ForwardIterator2>, ForwardIterator2>
  >,
>(
  first1: ForwardIterator1,
  last1: ForwardIterator1,
  first2: ForwardIterator2,
  last2: ForwardIterator2,
  pred: BinaryPredicator<
    IPointer.ValueType<ForwardIterator1>,
    IPointer.ValueType<ForwardIterator2>
  >,
): ForwardIterator1;

export function search<
  ForwardIterator1 extends Readonly<
    IForwardIterator<IPointer.ValueType<ForwardIterator1>, ForwardIterator1>
  >,
  ForwardIterator2 extends Readonly<
    IForwardIterator<IPointer.ValueType<ForwardIterator2>, ForwardIterator2>
  >,
>(
  first1: ForwardIterator1,
  last1: ForwardIterator1,
  first2: ForwardIterator2,
  last2: ForwardIterator2,
  pred: BinaryPredicator<
    IPointer.ValueType<ForwardIterator1>,
    IPointer.ValueType<ForwardIterator2>
  > = equal_to<unknown>,
): ForwardIterator1 {
  if (first2.equals(last2)) return first1;

  for (; !first1.equals(last1); first1 = first1.next()) {
    let it1: ForwardIterator1 = first1;
    let it2: ForwardIterator2 = first2;

    // CHECK BOTH ENDS BEFORE READING AN ELEMENT
    for (;;) {
      if (it2.equals(last2)) return first1;
      else if (it1.equals(last1)) return last1;
      else if (!pred(it1.value, it2.value)) break;

      it1 = it1.next();
      it2 = it2.next();
    }
  }
  return last1;
}
