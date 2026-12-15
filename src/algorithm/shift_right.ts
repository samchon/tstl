//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { General } from "../internal/functional/General";
import { IBidirectionalIterator } from "../iterator/IBidirectionalIterator";
import { advance } from "../iterator/advance";
import { distance } from "../iterator/distance";
import { copy_backward } from "./copy_backward";

/**
 * Shift the elements of `[first, last)` toward `last` by `n` positions.
 *
 * Moves the elements of `[first, last - n)` to `[first + n, last)` in order.
 * The elements left in `[first, first + n)` keep their former values, which
 * C++ leaves unspecified. When `n` is 0 or at least the length of the range,
 * the range is unchanged. `std::shift_right` accepts forward iterators.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param n Number of positions to shift, nonnegative.
 * @returns Start of the shifted elements, `first + n`, or `last` when `n` is at
 * least the length of the range.
 */
export function shift_right<
  ForwardIterator extends General<
    IBidirectionalIterator<IPointer.ValueType<ForwardIterator>, ForwardIterator>
  >,
>(first: ForwardIterator, last: ForwardIterator, n: number): ForwardIterator {
  if (n === 0) return first;
  if (n >= distance(first, last)) return last;
  const mid: ForwardIterator = advance(last, -n);
  return copy_backward(first, mid, last);
}
