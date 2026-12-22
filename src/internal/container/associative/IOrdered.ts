//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { Comparator } from "../../functional/Comparator";

/**
 * Members of a tree or flat container that place a key.
 *
 * @template IteratorT Iterator type of the container.
 */
export interface IOrdered<
  Key,
  IteratorT extends IOrdered.IPosition<IteratorT>,
> {
  /**
   * Get the iterator to the first element.
   */
  begin(): IteratorT;

  /**
   * Get the iterator past the last element.
   */
  end(): IteratorT;

  /**
   * Find the first element whose key does not precede `key`.
   *
   * @param key Key to search for.
   */
  lower_bound(key: Key): IteratorT;

  /**
   * Find the first element whose key follows `key`.
   *
   * @param key Key to search for.
   */
  upper_bound(key: Key): IteratorT;

  /**
   * Get the strict weak ordering of the keys.
   */
  key_comp(): Comparator<Key>;
}

/**
 * Types of {@link IOrdered}.
 */
export namespace IOrdered {
  /**
   * Members of an iterator that place a key.
   */
  export interface IPosition<IteratorT> {
    /**
     * Get the iterator at the previous position.
     */
    prev(): IteratorT;

    /**
     * Test whether two iterators refer to the same position.
     *
     * @param obj Iterator to compare with.
     */
    equals(obj: IteratorT): boolean;
  }
}
