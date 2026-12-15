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
 * Shared operations for ordered lookup and comparator access.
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
   * Get the ordering predicate used for keys.
   *
   * @returns The key comparator.
   */
  key_comp(): Comparator<Key>;

  /**
   * Get the ordering predicate used for stored values.
   *
   * @returns The value comparator.
   */
  value_comp(): Comparator<Elem>;

  /**
   * Find the first element whose key does not precede `key`.
   *
   * @param key Key to search for.
   * @returns The lower bound, or the end iterator.
   */
  lower_bound(key: Key): IteratorT;

  /**
   * Find the first element whose key follows `key`.
   *
   * @param key Key to search for.
   * @returns The upper bound, or the end iterator.
   */
  upper_bound(key: Key): IteratorT;

  /**
   * Find the half-open range of elements whose keys are equivalent to `key`.
   *
   * @param key Key to search for.
   * @returns The lower and upper bounds. They coincide if the key is absent.
   */
  equal_range(key: Key): Pair<IteratorT, IteratorT>;
}
