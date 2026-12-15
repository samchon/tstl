//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IContainer } from "../../../base/container/IContainer";
import { BinaryPredicator } from "../../functional/BinaryPredicator";
import { Hasher } from "../../functional/Hasher";
import { IAssociativeContainer } from "./IAssociativeContainer";

/**
 * Shared operations for hash-table capacity, buckets, hashing, and equality.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface IHashContainer<
  Key,
  T extends Elem,
  SourceT extends IHashContainer<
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
  /* ---------------------------------------------------------
        PREDICATORS
    --------------------------------------------------------- */
  /**
   * Get the function used to hash keys.
   *
   * @returns The configured key hash function.
   */
  hash_function(): Hasher<Key>;

  /**
   * Get the predicate used to compare keys for equivalence.
   *
   * @returns The configured key equivalence predicate.
   */
  key_eq(): BinaryPredicator<Key>;

  /* ---------------------------------------------------------
        GETTERS
    --------------------------------------------------------- */
  /**
   * Determine the bucket selected by the hash of `key`.
   *
   * @param key Target key.
   * @returns The bucket index for the given key.
   */
  bucket(key: Key): number;

  /**
   * Get the number of buckets, including empty buckets.
   */
  bucket_count(): number;

  /**
   * Count the elements stored in a bucket.
   *
   * @param index Zero-based bucket index.
   * @returns The number of elements in the selected bucket.
   */
  bucket_size(index: number): number;

  /**
   * Compute the current number of elements per bucket.
   *
   * @returns The element count divided by the bucket count.
   */
  load_factor(): number;

  /**
   * Get the configured threshold used when growing the hash table.
   *
   * @returns The current maximum load factor.
   */
  max_load_factor(): number;

  /* ---------------------------------------------------------
        SETTERS
    --------------------------------------------------------- */
  /**
   * Set the load-factor threshold used when growing the hash table.
   *
   * @param z New maximum load factor.
   */
  max_load_factor(z: number): void;

  /**
   * Request enough buckets for `n` elements at the current maximum load
   * factor.
   *
   * @param n Element count to accommodate.
   */
  reserve(n: number): void;

  /**
   * Rebuild the hash table with at least `n` buckets, and at least enough for
   * the current elements at the maximum load factor, subject to the library
   * minimum.
   *
   * @param n Requested number of buckets.
   */
  rehash(n: number): void;
}
