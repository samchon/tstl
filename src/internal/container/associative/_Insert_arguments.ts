//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IForwardIterator } from "../../../iterator/IForwardIterator";

/**
 * Arguments of an associative container's `insert()` overloads.
 *
 * @template Elem Element type to insert.
 * @template IteratorT Iterator type of the hint.
 */
export type _Insert_arguments<Elem, IteratorT> =
  | [elem: Elem]
  | [hint: IteratorT, elem: Elem]
  | [
      first: Readonly<IForwardIterator<Elem>>,
      last: Readonly<IForwardIterator<Elem>>,
    ];
