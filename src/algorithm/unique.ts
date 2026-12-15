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
 * Compact consecutive equivalent elements in place, keeping the first element
 * of each run. Erase the trailing range separately if the container should
 * shrink.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param pred Predicate for equivalence. Defaults to {@link equal_to}.
 *
 * @returns The new logical end of the compacted range.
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
  if (first.equals(last)) return last;

  let ret: InputIterator = first;
  for (first = first.next(); !first.equals(last); first = first.next())
    if (!pred(ret.value, first.value)) {
      ret = ret.next();
      ret.value = first.value;
    }
  return ret.next();
}
