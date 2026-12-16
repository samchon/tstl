//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IContainer } from "../../../base/container/IContainer";
import { Pair } from "../../../utility/Pair";
import { Comparator } from "../../functional/Comparator";
import { IAssociativeContainer } from "./IAssociativeContainer";

/**
 * Interface of ordered containers, which traverse keys in comparator order.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface ITreeContainer<
  Key,
  T extends Elem,
  SourceT extends ITreeContainer<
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
> extends IAssociativeContainer<
    Key,
    T,
    SourceT,
    IteratorT,
    ReverseIteratorT,
    Elem
  > {
  /**
   * Get the strict weak ordering of the keys.
   */
  key_comp(): Comparator<Key>;

  /**
   * Get the strict weak ordering of the elements, which compares their keys.
   */
  value_comp(): Comparator<Elem>;

  /**
   * Find the first element whose key does not precede `key`.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns An iterator to the element, or `end()` when every key precedes
   * `key`.
   */
  lower_bound(key: Key): IteratorT;

  /**
   * Find the first element whose key follows `key`.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns An iterator to the element, or `end()` when no key follows
   * `key`.
   */
  upper_bound(key: Key): IteratorT;

  /**
   * Find the range of the elements with a key equivalent to `key`.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns The pair of `lower_bound(key)` and `upper_bound(key)`, which
   * are equal when no key is equivalent.
   */
  equal_range(key: Key): Pair<IteratorT, IteratorT>;
}
