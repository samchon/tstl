//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IPointer } from "../functional/IPointer";
import { IReversableIterator } from "./IReversableIterator";
import { IReverseIterator } from "./IReverseIterator";

/**
 * Create the reverse iterator whose base is `it`.
 *
 * The reverse iterator designates the element before `it`.
 *
 * @param it Iterator to use as the base.
 */
export function make_reverse_iterator<
  IteratorT extends IReversableIterator<
    IPointer.ValueType<IteratorT>,
    IteratorT,
    ReverseT
  >,
  ReverseT extends IReverseIterator<
    IPointer.ValueType<IteratorT>,
    IteratorT,
    ReverseT
  >,
>(it: IteratorT): ReverseT {
  return it.reverse();
}
