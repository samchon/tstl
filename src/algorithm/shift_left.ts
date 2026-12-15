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
