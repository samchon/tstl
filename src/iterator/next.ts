//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { IForwardIterator } from "./IForwardIterator";
import { advance } from "./advance";

/**
 * Get the iterator `n` positions after `it`.
 *
 * Takes constant time when `n` is `1` or `it` has `advance()`, and time
 * linear in `n` otherwise.
 *
 * @param it Starting iterator.
 * @param n Integer number of positions; a negative value moves backward.
 * Defaults to `1`.
 * @throws {@link InvalidArgument} when `n` is negative and `it` has no
 * `prev()`, where C++ leaves the behavior undefined.
 */
export function next<
  ForwardIterator extends IForwardIterator<
    IPointer.ValueType<ForwardIterator>,
    ForwardIterator
  >,
>(it: ForwardIterator, n: number = 1): ForwardIterator {
  if (n === 1) return it.next();
  else return advance(it, n);
}
