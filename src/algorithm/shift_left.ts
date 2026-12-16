//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { General } from "../internal/functional/General";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { advance } from "../iterator/advance";
import { distance } from "../iterator/distance";
import { copy } from "./copy";

/**
 * Shift the elements of `[first, last)` toward `first` by `n` positions.
 *
 * Moves the elements of `[first + n, last)` to `[first, last - n)` in order.
 * The elements left in `[last - n, last)` keep their former values, which C++
 * leaves unspecified. When `n` is 0 or at least the length of the range, the
 * range is unchanged.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param n Number of positions to shift, nonnegative.
 * @returns End of the shifted elements, `last - n`, or `first` when `n` is at
 * least the length of the range.
 */
export function shift_left<
  ForwardIterator extends General<
    IForwardIterator<IPointer.ValueType<ForwardIterator>, ForwardIterator>
  >,
>(first: ForwardIterator, last: ForwardIterator, n: number): ForwardIterator {
  if (n === 0) return last;
  if (n >= distance(first, last)) return first;
  const mid: ForwardIterator = advance(first, n);
  return copy(mid, last, first);
}
