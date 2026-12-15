//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { General } from "../internal/functional/General";
import { IForwardIterator } from "../iterator/IForwardIterator";

/**
 * Exchange the values referenced by the two iterators.
 *
 * @param x Forward iterator to swap its value.
 * @param y Forward iterator to swap its value.
 */
export function iter_swap<
  ForwardIterator1 extends General<
    IForwardIterator<IPointer.ValueType<ForwardIterator1>, ForwardIterator1>
  >,
  ForwardIterator2 extends General<
    IForwardIterator<IPointer.ValueType<ForwardIterator1>, ForwardIterator2>
  >,
>(x: ForwardIterator1, y: ForwardIterator2): void {
  [x.value, y.value] = [y.value, x.value];
}
