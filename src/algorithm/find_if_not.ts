//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { UnaryPredicator } from "../internal/functional/UnaryPredicator";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { find_if } from "./find_if";

/**
 * Find the first element that fails `pred`.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param pred Predicate to test each element.
 *
 * @returns The first iterator whose element fails `pred`, or the end of the
 * range.
 */
export function find_if_not<
  InputIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  pred: UnaryPredicator<IPointer.ValueType<InputIterator>>,
): InputIterator {
  return find_if(first, last, (elem) => !pred(elem));
}
