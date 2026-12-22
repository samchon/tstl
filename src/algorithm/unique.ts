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
import { adjacent_find } from "./adjacent_find";

/**
 * Remove all but the first of each run of equal elements in `[first, last)`.
 *
 * Each element compares with the last element kept, as `pred(kept, element)`.
 * The kept elements move to the front in their original order. The elements
 * from the returned position to `last` keep their former values, which C++
 * leaves unspecified. The container keeps its size; erase from the returned
 * position to `last` to shrink it.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param pred Equivalence relation: returns `true` when the arguments are
 * equal. Defaults to {@link equal_to}.
 * @returns End of the kept elements.
 */
export function unique<
  InputIterator extends General<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
>(
  first: InputIterator,
  last: InputIterator,
  pred: BinaryPredicator<IPointer.ValueType<InputIterator>> = equal_to,
): InputIterator {
  // THE ELEMENTS UP TO THE FIRST REPEATED ONE STAY IN PLACE
  let ret: InputIterator = adjacent_find(first, last, pred);
  if (ret.equals(last)) return last;

  for (first = ret.next().next(); !first.equals(last); first = first.next())
    if (!pred(ret.value, first.value)) {
      ret = ret.next();
      ret.value = first.value;
    }
  return ret.next();
}
