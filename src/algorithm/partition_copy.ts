//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { UnaryPredicator } from "../internal/functional/UnaryPredicator";
import { Writeonly } from "../internal/functional/Writeonly";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { Pair } from "../utility/Pair";

/**
 * Copy each element of `[first, last)` to one of two outputs by `pred`.
 *
 * Each output receives its elements in input order. The output ranges must not
 * overlap the input.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param output_true Start of the output range for elements satisfying `pred`.
 * @param output_false Start of the output range for the other elements.
 * @param pred Predicate selecting the output of each element.
 * @returns The ends of the two output ranges, in parameter order.
 */
export function partition_copy<
  InputIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
  OutputIterator1 extends Writeonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, OutputIterator1>
  >,
  OutputIterator2 extends Writeonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, OutputIterator2>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  output_true: OutputIterator1,
  output_false: OutputIterator2,
  pred: UnaryPredicator<IPointer.ValueType<InputIterator>>,
): Pair<OutputIterator1, OutputIterator2> {
  for (; !first.equals(last); first = first.next())
    if (pred(first.value)) {
      output_true.value = first.value;
      output_true = output_true.next();
    } else {
      output_false.value = first.value;
      output_false = output_false.next();
    }
  return new Pair(output_true, output_false);
}
