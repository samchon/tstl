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
import { find_if } from "./find_if";

/**
 * Remove the elements of `[first, last)` satisfying `pred`.
 *
 * The kept elements move to the front in their original order. The elements
 * from the returned position to `last` keep their former values, which C++
 * leaves unspecified. The container keeps its size; erase from the returned
 * position to `last` to shrink it.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param pred Predicate selecting the elements to remove.
 * @returns End of the kept elements.
 */
export function remove_if<
  InputIterator extends General<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  pred: UnaryPredicator<IPointer.ValueType<InputIterator>>,
): InputIterator {
  // THE ELEMENTS BEFORE THE FIRST REMOVED ONE STAY IN PLACE
  let ret: InputIterator = find_if(first, last, pred);
  if (ret.equals(last)) return last;

  for (first = ret.next(); !first.equals(last); first = first.next())
    if (!pred(first.value)) {
      ret.value = first.value;
      ret = ret.next();
    }
  return ret;
}
