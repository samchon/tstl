//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { General } from "../internal/functional/General";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { iter_swap } from "./iter_swap";

/**
 * Rotate the range in place so that `middle` becomes its first position in the
 * resulting order.
 *
 * @param first Start of the range.
 * @param middle Original position of the element that will come first.
 * @param last Exclusive end of the range.
 *
 * @returns The new position of the original first element. If the split is at
 * the start or end, the result is the opposite boundary.
 */
export function rotate<
  InputIterator extends General<
    IForwardIterator<IPointer.ValueType<InputIterator>, InputIterator>
  >,
>(
  first: InputIterator,
  middle: InputIterator,
  last: InputIterator,
): InputIterator {
  if (first.equals(middle)) return last;
  if (middle.equals(last)) return first;

  // Swap until the original right block has moved to the front.
  let right: InputIterator = middle;
  do {
    iter_swap(first, right);
    first = first.next();
    right = right.next();
    if (first.equals(middle)) middle = right;
  } while (!right.equals(last));

  const result: InputIterator = first;
  // Continue rotating the remaining suffix around its updated middle.
  right = middle;
  while (!right.equals(last)) {
    iter_swap(first, right);
    first = first.next();
    right = right.next();
    if (first.equals(middle)) middle = right;
    else if (right.equals(last)) right = middle;
  }
  return result;
}
