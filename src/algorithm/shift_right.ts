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
