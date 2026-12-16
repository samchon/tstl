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
 * Test whether no two adjacent elements of `[first, last)` are equal.
 *
 * TSTL extension with no C++ counterpart.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param pred Equivalence relation: returns `true` when the arguments are
 * equal. Defaults to {@link equal_to}.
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
    // AN UNTYPED NON-BOOLEAN RESULT COUNTS AS UNEQUAL
    // lint-disable-next-line typescript/no-unnecessary-boolean-literal-compare
    if (pred(first.value, next.value) === true) return false;
    first = first.next();
  }
  return true;
}
