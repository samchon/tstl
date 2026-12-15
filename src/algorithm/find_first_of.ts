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
 * Find the first element of `[first1, last1)` found in `[first2, last2)`.
 *
 * Elements compare with {@link equal_to}.
 *
 * Performs at most `N M` comparisons, where N and M are the lengths of the
 * first and second ranges.
 *
 * @param first1 Start of the first range.
 * @param last1 End of the first range.
 * @param first2 Start of the second range.
 * @param last2 End of the second range.
 * @returns Position of the first match in the first range, or `last1` when none
 * exists.
 */
export function find_first_of<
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
): Iterator1;

/**
 * Find the first element of `[first1, last1)` found in `[first2, last2)`.
 *
 * Performs at most `N M` applications of `pred`, where N and M are the lengths
 * of the first and second ranges.
 *
 * @param first1 Start of the first range.
 * @param last1 End of the first range.
 * @param first2 Start of the second range.
 * @param last2 End of the second range.
 * @param pred Equivalence relation: returns `true` when the arguments are
 * equal.
 * @returns Position of the first match in the first range, or `last1` when none
 * exists.
 */
export function find_first_of<
  Iterator1 extends Readonly<
    IForwardIterator<IPointer.ValueType<Iterator1>, Iterator1>
  >,
  Iterator2 extends Readonly<
    IForwardIterator<IPointer.ValueType<Iterator2>, Iterator2>
  >,
>(
  first1: Iterator1,
  last1: Iterator1,
  first2: Iterator2,
  last2: Iterator2,
  pred: BinaryPredicator<
    IPointer.ValueType<Iterator1>,
    IPointer.ValueType<Iterator2>
  >,
): Iterator1;

export function find_first_of<
  Iterator1 extends Readonly<
    IForwardIterator<IPointer.ValueType<Iterator1>, Iterator1>
  >,
  Iterator2 extends Readonly<
    IForwardIterator<IPointer.ValueType<Iterator2>, Iterator2>
  >,
>(
  first1: Iterator1,
  last1: Iterator1,
  first2: Iterator2,
  last2: Iterator2,
  pred: BinaryPredicator<
    IPointer.ValueType<Iterator1>,
    IPointer.ValueType<Iterator2>
  > = equal_to<unknown>,
): Iterator1 {
  for (; !first1.equals(last1); first1 = first1.next())
    for (let it: Iterator2 = first2; !it.equals(last2); it = it.next())
      if (pred(first1.value, it.value)) return first1;

  return last1;
}
