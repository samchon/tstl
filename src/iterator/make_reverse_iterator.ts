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
 * Construct a reverse iterator from its underlying forward position.
 *
 * @param it Forward iterator that supplies a reverse iterator.
 * @returns A reverse iterator with `it` as its base.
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
