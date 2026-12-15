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
 * Copy the range, substituting `new_val` for every element that satisfies
 * `pred`.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param result Iterator to the start of the destination.
 * @param pred Predicate selecting elements to replace.
 * @param new_val Replacement value.
 *
 * @returns The iterator immediately after the last value written.
 */
export function replace_copy_if<
  InputIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
  OutputIterator extends Writeonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, OutputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  result: OutputIterator,
  pred: UnaryPredicator<IPointer.ValueType<InputIterator>>,
  new_val: IPointer.ValueType<InputIterator>,
): OutputIterator {
  for (; !first.equals(last); first = first.next()) {
    if (pred(first.value)) result.value = new_val;
    else result.value = first.value;

    result = result.next();
  }

  return result;
}
