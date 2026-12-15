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
 * Rotate `[first, last)` so that the element at `middle` becomes the first.
 *
 * `middle` must lie in `[first, last]`.
 *
 * @param first Start of the range.
 * @param middle Position of the element to move to `first`.
 * @param last End of the range.
 * @returns The new position of the element originally at `first`, which is
 * `first + (last - middle)`; `last` when `middle` equals `first`.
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
