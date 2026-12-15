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

/**
 * Copy elements that fail `pred`, preserving their order.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param output Iterator to the start of the destination.
 * @param pred Predicate selecting elements to exclude.
 *
 * @returns The iterator immediately after the last value written.
 */
export function remove_copy_if<
  InputIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, OutputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  output: OutputIterator,
  pred: UnaryPredicator<IPointer.ValueType<InputIterator>>,
): OutputIterator {
  for (; !first.equals(last); first = first.next()) {
    if (pred(first.value)) continue;

    output.value = first.value;
    output = output.next();
  }

  return output;
}
