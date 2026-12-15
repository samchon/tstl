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
 * Write the elements of the first sorted range left after removing one match
 * for each equivalent element in the second.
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
export function set_difference<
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
  while (!first1.equals(last1) && !first2.equals(last2))
    if (comp(first1.value, first2.value)) {
      output.value = first1.value;

      output = output.next();
      first1 = first1.next();
    } else if (comp(first2.value, first1.value)) first2 = first2.next();
    else {
      first1 = first1.next();
      first2 = first2.next();
    }
  return copy(first1, last1, output);
}
