//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IContainer } from "../../../base/container/IContainer";

/**
 * Shared interface for containers addressed by keys.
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
   * Find an element with an equivalent key.
   *
   * @param key Key to search for.
   * @returns An iterator to a matching element, or the end iterator when the
   * key is absent.
   */
  find(key: Key): IteratorT;

  /**
   * Test whether the container has an equivalent key.
   *
   * @param key Key to search for.
   * @returns Whether a matching key exists.
   */
  has(key: Key): boolean;

  /**
   * Count the elements with an equivalent key.
   *
   * @param key Key to search for.
   * @returns The number of elements with an equivalent key.
   */
  count(key: Key): number;

  /**
   * Erase the elements with an equivalent key.
   *
   * @param key Key to search for.
   * @returns The number of erased elements.
   */
  erase(key: Key): number;

  /**
   * @inheritDoc
   */
  erase(pos: IteratorT): IteratorT;

  /**
   * @inheritDoc
   */
  erase(first: IteratorT, last: IteratorT): IteratorT;
}
