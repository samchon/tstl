//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { UnaryPredicator } from "../internal/functional/UnaryPredicator";
import { IForwardIterator } from "../iterator/IForwardIterator";

/**
 * Test whether every element of `[first, last)` satisfies `pred`.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param pred Predicate applied to each element.
 * @returns `true` when every element satisfies `pred`, including for an empty
 * range.
 */
export function all_of<
  InputIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  pred: UnaryPredicator<IPointer.ValueType<InputIterator>>,
): boolean {
  for (let it: InputIterator = first; !it.equals(last); it = it.next())
    if (!pred(it.value)) return false;

  return true;
}
