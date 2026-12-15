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
 * Count the elements that satisfy `pred`.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param pred Predicate to test each element.
 *
 * @returns The number of matching elements.
 */
export function count_if<
  InputIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  pred: UnaryPredicator<IPointer.ValueType<InputIterator>>,
): number {
  let ret: number = 0;

  for (let it: InputIterator = first; !it.equals(last); it = it.next())
    if (pred(it.value)) ++ret;

  return ret;
}
