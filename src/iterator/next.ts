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
 * Return an iterator `n` positions after `it`.
 *
 * @param it Starting iterator.
 * @param n Number of steps forward. Defaults to `1`.
 * @returns The resulting iterator.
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
