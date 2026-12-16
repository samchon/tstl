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
 * Get the iterator `n` positions before `it`.
 *
 * Takes constant time when `n` is `1` or `it` has `advance()`, and time
 * linear in `n` otherwise.
 *
 * @param it Starting iterator.
 * @param n Integer number of positions; a negative value moves forward.
 * Defaults to `1`.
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
