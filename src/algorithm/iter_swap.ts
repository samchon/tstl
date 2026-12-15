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
 * Swap the values that `x` and `y` point to.
 *
 * @param x Iterator to the first value.
 * @param y Iterator to the second value.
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
