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
 * Copy `[first, last)`, writing `new_val` for each element satisfying `pred`.
 *
 * The output range must not overlap the input.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param result Start of the output range.
 * @param pred Predicate selecting the elements to replace.
 * @param new_val Value to write in their place.
 * @returns The end of the output range.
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
