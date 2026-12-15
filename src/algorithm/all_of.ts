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
 * Test whether every element satisfies `pred`. An empty range satisfies this
 * condition.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param pred Predicate to test each element.
 *
 * @returns Whether every element satisfies the predicate.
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
