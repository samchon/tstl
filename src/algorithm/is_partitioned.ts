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
 * Test whether all elements satisfying `pred` precede all elements that fail
 * it.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param pred Predicate selecting the elements in the first partition.
 *
 * @returns Whether the range is partitioned by the predicate.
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

  for (; !first.equals(last); first = first.next())
    if (pred(first.value)) return false;

  return true;
}
