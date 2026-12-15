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
 * Find the first element of `[first, last)` that does not satisfy `pred`.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param pred Predicate applied to each element.
 * @returns Position of the first such element, or `last` when none exists.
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
