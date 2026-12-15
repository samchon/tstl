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
 * Compact elements that fail `pred` in place, preserving their order. Erase
 * the trailing range separately if the container should shrink.
 *
 * @param first Start of the range.
 * @param last Exclusive end of the range.
 * @param pred Predicate selecting elements to exclude.
 *
 * @returns The new logical end of the retained elements.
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
  let ret: InputIterator = first;

  while (!first.equals(last)) {
    if (!pred(first.value)) {
      ret.value = first.value;
      ret = ret.next();
    }
    first = first.next();
  }
  return ret;
}
