//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IContainer } from "../../../base/container/IContainer";

/**
 * Interface of associative containers, which look up elements by key.
 *
 * @template Key Key of an element: the element itself in a set, its `first`
 * in a map.
 * @template Elem Type accepted by insertion and assignment.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface IAssociativeContainer<
  Key,
  T extends Elem,
  SourceT extends IAssociativeContainer<
    Key,
    T,
    SourceT,
    IteratorT,
    ReverseIteratorT,
    Elem
  >,
  IteratorT extends IContainer.Iterator<
    T,
    SourceT,
    IteratorT,
    ReverseIteratorT,
    Elem
  >,
  ReverseIteratorT extends IContainer.ReverseIterator<
    T,
    SourceT,
    IteratorT,
    ReverseIteratorT,
    Elem
  >,
  Elem,
> extends IContainer<T, SourceT, IteratorT, ReverseIteratorT, Elem> {
  /**
   * Find an element with a key equivalent to `key`.
   *
   * @param key Key to search for.
   * @returns An iterator to the first such element in traversal order, or
   * `end()` when there is none.
   */
  find(key: Key): IteratorT;

  /**
   * Test whether an element has a key equivalent to `key`.
   *
   * @param key Key to search for.
   */
  has(key: Key): boolean;

  /**
   * Count the elements with a key equivalent to `key`.
   *
   * @param key Key to search for.
   */
  count(key: Key): number;

  /**
   * Erase the elements with a key equivalent to `key`.
   *
   * @param key Key to search for.
   * @returns The number of erased elements.
   */
  erase(key: Key): number;

  /**
   * Erase the element at `pos`.
   *
   * @param pos Iterator to the element to erase.
   * @returns An iterator to the element that followed the erased one, or
   * `end()`.
   */
  erase(pos: IteratorT): IteratorT;

  /**
   * Erase the elements of `[first, last)`.
   *
   * @param first Start of the range.
   * @param last End of the range.
   * @returns An iterator to the element that followed the erased ones, or
   * `end()`.
   */
  erase(first: IteratorT, last: IteratorT): IteratorT;
}
