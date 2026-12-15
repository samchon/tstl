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
 * Copy matching and nonmatching elements to separate destinations, preserving
 * their order within each destination.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param output_true Start of the output for matching elements.
 * @param output_false Start of the output for nonmatching elements.
 * @param pred Predicate selecting the elements in the first partition.
 *
 * @returns A pair containing the end of the matching output and the end of the
 * nonmatching output.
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
