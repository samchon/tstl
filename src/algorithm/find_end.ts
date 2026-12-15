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
 * Find the last occurrence of `[first2, last2)` within `[first1, last1)`.
 *
 * Elements compare with {@link equal_to}.
 *
 * Performs at most `M * (N - M + 1) + M * (M - 1) / 2` comparisons when
 * `N >= M` and `N * (N + 1) / 2` when `N < M`, where N and M are the lengths of
 * the first and second ranges. `std::find_end` bounds them at
 * `M * (N - M + 1)` when `N >= M` and at zero otherwise.
 *
 * @param first1 Start of the first range.
 * @param last1 End of the first range.
 * @param first2 Start of the second range.
 * @param last2 End of the second range.
 * @returns Start of the last occurrence, or `last1` when none exists or the
 * second range is empty.
 */
export function find_end<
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
 * Find the last occurrence of `[first2, last2)` within `[first1, last1)`.
 *
 * Performs at most `M * (N - M + 1) + M * (M - 1) / 2` applications of `pred`
 * when `N >= M` and `N * (N + 1) / 2` when `N < M`, where N and M are the
 * lengths of the first and second ranges. `std::find_end` bounds them at
 * `M * (N - M + 1)` when `N >= M` and at zero otherwise.
 *
 * @param first1 Start of the first range.
 * @param last1 End of the first range.
 * @param first2 Start of the second range.
 * @param last2 End of the second range.
 * @param pred Binary predicate: returns `true` when the arguments match.
 * @returns Start of the last occurrence, or `last1` when none exists or the
 * second range is empty.
 */
export function find_end<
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

export function find_end<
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
  if (first2.equals(last2)) return last1;

  let ret: Iterator1 = last1;
  for (; !first1.equals(last1); first1 = first1.next()) {
    let it1: Iterator1 = first1;
    let it2: Iterator2 = first2;

    while (pred(it1.value, it2.value)) {
      it1 = it1.next();
      it2 = it2.next();

      if (it2.equals(last2)) {
        ret = first1;
        break;
      } else if (it1.equals(last1)) return ret;
    }
  }
  return ret;
}
