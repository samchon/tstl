//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { InvalidArgument } from "../exception/InvalidArgument";
import { IPointer } from "../functional/IPointer";
import { IForwardIterator } from "./IForwardIterator";
import { IRandomAccessIterator } from "./IRandomAccessIterator";

/**
 * Return an iterator offset by `n` positions. A negative offset requires
 * backward traversal support.
 *
 * @param it Starting iterator.
 * @param n Signed number of steps in traversal order.
 *
 * @returns The iterator reached after moving by `n`.
 */
export function advance<
  InputIterator extends IForwardIterator<
    IPointer.ValueType<InputIterator>,
    InputIterator
  >,
>(it: InputIterator, n: number): InputIterator;

export function advance<
  InputIterator extends IRandomAccessIterator<
    IPointer.ValueType<InputIterator>,
    InputIterator
  >,
>(it: InputIterator, n: number): InputIterator {
  if (n === 0) return it;
  else if (it.advance instanceof Function) return it.advance(n);

  let stepper: (it: InputIterator) => InputIterator;
  if (n < 0) {
    if (!(it.prev instanceof Function))
      throw new InvalidArgument(
        "Error on std.advance(): parametric iterator is not a bi-directional iterator, thus advancing to negative direction is not possible.",
      );

    stepper = (it) => it.prev();
    n = -n;
  } else stepper = (it) => it.next();

  while (n-- > 0) it = stepper(it);
  return it;
}
