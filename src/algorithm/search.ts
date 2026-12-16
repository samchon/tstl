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
 * Find the first occurrence of `[first2, last2)` in `[first1, last1)`.
 *
 * Elements compare with {@link equal_to}. An empty second range matches at
 * `first1`.
 *
 * Performs `O(N * M)` comparisons, where N and M are the lengths of the first
 * and second ranges.
 *
 * @param first1 Start of the range to search.
 * @param last1 End of the range to search.
 * @param first2 Start of the sequence to find.
 * @param last2 End of the sequence to find.
 * @returns Start of the first occurrence, or `last1` when none exists.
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
 * Find the first occurrence of `[first2, last2)` in `[first1, last1)`.
 *
 * An empty second range matches at `first1`.
 *
 * Performs `O(N * M)` applications of `pred`, where N and M are the lengths of
 * the first and second ranges.
 *
 * @param first1 Start of the range to search.
 * @param last1 End of the range to search.
 * @param first2 Start of the sequence to find.
 * @param last2 End of the sequence to find.
 * @param pred Binary predicate: returns `true` when the arguments match.
 * @returns Start of the first occurrence, or `last1` when none exists.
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
