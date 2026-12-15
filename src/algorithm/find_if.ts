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
 * Find the first element of `[first, last)` that satisfies `pred`.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param pred Predicate applied to each element.
 * @returns Position of the first match, or `last` when none exists.
 */
export function find_if<
  InputIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  pred: UnaryPredicator<IPointer.ValueType<InputIterator>>,
): InputIterator {
  for (let it: InputIterator = first; !it.equals(last); it = it.next())
    if (pred(it.value)) return it;

  return last;
}
