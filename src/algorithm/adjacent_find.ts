//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { equal_to } from "../functional/equal_to";
import { BinaryPredicator } from "../internal/functional/BinaryPredicator";
import { IForwardIterator } from "../iterator/IForwardIterator";

/**
 * Find the first pair of adjacent elements that satisfy `pred`.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param pred Binary predicate applied to each pair of adjacent elements:
 * returns `true` when the pair matches. Defaults to {@link equal_to}.
 * @returns Position of the first element of the first matching pair, or `last`
 * when no pair matches.
 */
export function adjacent_find<
  InputIterator extends Readonly<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  pred: BinaryPredicator<IPointer.ValueType<InputIterator>> = equal_to,
): InputIterator {
  if (!first.equals(last)) {
    let next: InputIterator = first.next();

    while (!next.equals(last)) {
      if (pred(first.value, next.value)) return first;

      first = first.next();
      next = next.next();
    }
  }
  return last;
}
