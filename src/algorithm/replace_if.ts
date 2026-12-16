//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { General } from "../internal/functional/General";
import { UnaryPredicator } from "../internal/functional/UnaryPredicator";
import { IForwardIterator } from "../iterator/IForwardIterator";

/**
 * Replace every element of `[first, last)` satisfying `pred` with `new_val`.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param pred Predicate selecting the elements to replace.
 * @param new_val Value to assign.
 */
export function replace_if<
  InputIterator extends General<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  pred: UnaryPredicator<IPointer.ValueType<InputIterator>>,
  new_val: IPointer.ValueType<InputIterator>,
): void {
  for (let it: InputIterator = first; !it.equals(last); it = it.next())
    // AN UNTYPED NON-BOOLEAN RESULT COUNTS AS UNSATISFIED
    // lint-disable-next-line typescript/no-unnecessary-boolean-literal-compare
    if (pred(it.value) === true) it.value = new_val;
}
