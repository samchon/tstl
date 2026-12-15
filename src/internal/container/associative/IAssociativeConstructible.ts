//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IForwardIterator } from "../../../iterator/IForwardIterator";

/**
 * Associative container that a constructor overload fills.
 *
 * @template Elem Element type of the initial items and range
 */
export interface IAssociativeConstructible<
  Elem,
  IteratorT extends Readonly<IForwardIterator<Elem, IteratorT>>,
> {
  begin(): IteratorT;
  end(): IteratorT;
  push(...items: Elem[]): number;
  assign<InputIterator extends Readonly<IForwardIterator<Elem, InputIterator>>>(
    first: InputIterator,
    last: InputIterator,
  ): void;
}
