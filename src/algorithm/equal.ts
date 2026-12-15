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
 * Compare corresponding elements in traversal order.
 *
 * @param first1 Start of the first range.
 * @param last1 Exclusive end of the first range.
 * @param first2 Start of the second range, which must contain at least as many
 * elements as the first.
 *
 * @returns Whether every element in the first range matches its counterpart in
 * the second.
 */
export function equal<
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
): boolean;

/**
 * Compare corresponding elements in traversal order.
 *
 * @param first1 Start of the first range.
 * @param last1 Exclusive end of the first range.
 * @param first2 Start of the second range, which must contain at least as many
 * elements as the first.
 * @param pred Predicate for equivalence.
 *
 * @returns Whether every element in the first range matches its counterpart in
 * the second.
 */
export function equal<
  InputIterator1 extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator1>, InputIterator1>
  >,
  InputIterator2 extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator2>, InputIterator2>
  >,
>(
  first1: InputIterator1,
  last1: InputIterator1,
  first2: InputIterator2,
  pred: BinaryPredicator<
    IPointer.ValueType<InputIterator1>,
    IPointer.ValueType<InputIterator2>
  >,
): boolean;

export function equal<
  InputIterator1 extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator1>, InputIterator1>
  >,
  InputIterator2 extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator2>, InputIterator2>
  >,
>(
  first1: InputIterator1,
  last1: InputIterator1,
  first2: InputIterator2,
  pred: BinaryPredicator<
    IPointer.ValueType<InputIterator1>,
    IPointer.ValueType<InputIterator2>
  > = equal_to<unknown>,
): boolean {
  while (!first1.equals(last1))
    if (!pred(first1.value, first2.value)) return false;
    else {
      first1 = first1.next();
      first2 = first2.next();
    }
  return true;
}
