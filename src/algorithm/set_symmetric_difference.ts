//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { less } from "../functional/less";
import { Comparator } from "../internal/functional/Comparator";
import { Writeonly } from "../internal/functional/Writeonly";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { copy } from "./copy";

/**
 * Write elements present in excess on either side of two sorted ranges, after
 * canceling matching pairs.
 *
 * @param first1 Start of the first sorted range.
 * @param last1 Exclusive end of the first sorted range.
 * @param first2 Start of the second sorted range.
 * @param last2 Exclusive end of the second sorted range.
 * @param output Iterator to the start of the destination.
 * @param comp Strict ordering predicate. Return `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 *
 * @returns The iterator immediately after the last value written.
 */
export function set_symmetric_difference<
  InputIterator1 extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator1>, InputIterator1>
  >,
  InputIterator2 extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator1>, InputIterator2>
  >,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<InputIterator1>, OutputIterator>
  >,
>(
  first1: InputIterator1,
  last1: InputIterator1,
  first2: InputIterator2,
  last2: InputIterator2,
  output: OutputIterator,
  comp: Comparator<IPointer.ValueType<InputIterator1>> = less,
): OutputIterator {
  while (true) {
    if (first1.equals(last1)) {
      // VIEW THE SECOND RANGE BY THE VALUE TYPE IT SHARES WITH THE FIRST
      const rest: Readonly<
        IForwardIterator<IPointer.ValueType<InputIterator1>, InputIterator2>
      > = first2;
      return copy(rest, last2, output);
    } else if (first2.equals(last2)) return copy(first1, last1, output);

    if (comp(first1.value, first2.value)) {
      output.value = first1.value;

      output = output.next();
      first1 = first1.next();
    } else if (comp(first2.value, first1.value)) {
      output.value = first2.value;

      output = output.next();
      first2 = first2.next();
    } else {
      // equals
      first1 = first1.next();
      first2 = first2.next();
    }
  }
}
