//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { IBidirectionalIterator } from "./IBidirectionalIterator";
import { advance } from "./advance";

/**
 * Return an iterator `n` positions before `it`.
 *
 * @param it Starting iterator.
 * @param n Number of steps backward. Defaults to `1`.
 * @returns The resulting iterator.
 */
export function prev<
  BidirectionalIterator extends IBidirectionalIterator<
    IPointer.ValueType<BidirectionalIterator>,
    BidirectionalIterator
  >,
>(it: BidirectionalIterator, n: number = 1): BidirectionalIterator {
  if (n === 1) return it.prev();
  else return advance(it, -n);
}
