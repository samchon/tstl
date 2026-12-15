//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { equal_to } from "../functional/equal_to";
import { BinaryPredicator } from "../internal/functional/BinaryPredicator";
import { General } from "../internal/functional/General";
import { IForwardIterator } from "../iterator/IForwardIterator";

/**
 * Test whether the range has no adjacent equivalent elements.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param pred Predicate for equivalence. Defaults to {@link equal_to}.
 *
 * @returns Whether there is no adjacent equivalent pair.
 */
export function is_unique<
  InputIterator extends General<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  pred: BinaryPredicator<IPointer.ValueType<InputIterator>> = equal_to,
): boolean {
  if (first.equals(last)) return true;

  let next: InputIterator = first.next();
  for (; !next.equals(last); next = next.next()) {
    if (pred(first.value, next.value) === true) return false;
    first = first.next();
  }
  return true;
}
