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
 * Copy the elements of two sorted ranges that the other range lacks.
 *
 * Both ranges must be sorted under `comp`. For a value equivalent to m elements
 * of the first range and n of the second, the last `m - n` of the first range's
 * elements are copied when `m > n`, and the last `n - m` of the second range's
 * when `n > m`. The output is sorted. The output range must not overlap either
 * input.
 *
 * @param first1 Start of the first sorted range.
 * @param last1 End of the first sorted range.
 * @param first2 Start of the second sorted range.
 * @param last2 End of the second sorted range.
 * @param output Start of the output range.
 * @param comp Strict weak ordering: returns `true` when the first argument
 * precedes the second. Defaults to {@link less}.
 * @returns End of the output range.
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
