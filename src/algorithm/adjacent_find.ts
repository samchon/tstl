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
 * Find the first adjacent pair that satisfies `pred`.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param pred Predicate for equivalence. Defaults to {@link equal_to}.
 *
 * @returns The first iterator in the matching pair, or the end of the range.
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
