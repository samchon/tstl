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
 * Test whether the elements that satisfy `pred` precede those that do not.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param pred Predicate selecting the elements of the first group.
 */
export function is_partitioned<
  ForwardIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<ForwardIterator>, ForwardIterator>
  >,
>(
  first: ForwardIterator,
  last: ForwardIterator,
  pred: UnaryPredicator<IPointer.ValueType<ForwardIterator>>,
): boolean {
  while (!first.equals(last) && pred(first.value)) first = first.next();
  if (first.equals(last)) return true;

  // THE FIRST LOOP HAS TESTED THIS ELEMENT
  for (first = first.next(); !first.equals(last); first = first.next())
    if (pred(first.value)) return false;

  return true;
}
