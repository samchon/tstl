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
import { Pair } from "../utility/Pair";

/**
 * Find the first mismatch between `[first1, last1)` and the range at `first2`.
 *
 * Elements compare with {@link equal_to}. The second range must hold at least
 * as many elements as the first.
 *
 * @param first1 Start of the first range.
 * @param last1 End of the first range.
 * @param first2 Start of the second range.
 * @returns Positions of the first mismatching pair, or `last1` and its
 * counterpart in the second range when none exists.
 */
export function mismatch<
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
): Pair<Iterator1, Iterator2>;

/**
 * Find the first mismatch between `[first1, last1)` and the range at `first2`.
 *
 * The second range must hold at least as many elements as the first.
 *
 * @param first1 Start of the first range.
 * @param last1 End of the first range.
 * @param first2 Start of the second range.
 * @param pred Equivalence relation: returns `true` when the arguments are
 * equal.
 * @returns Positions of the first mismatching pair, or `last1` and its
 * counterpart in the second range when none exists.
 */
export function mismatch<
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
  pred: BinaryPredicator<
    IPointer.ValueType<Iterator1>,
    IPointer.ValueType<Iterator2>
  >,
): Pair<Iterator1, Iterator2>;

export function mismatch<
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
  pred: BinaryPredicator<
    IPointer.ValueType<Iterator1>,
    IPointer.ValueType<Iterator2>
  > = equal_to<unknown>,
): Pair<Iterator1, Iterator2> {
  while (!first1.equals(last1) && pred(first1.value, first2.value)) {
    first1 = first1.next();
    first2 = first2.next();
  }
  return new Pair(first1, first2);
}
