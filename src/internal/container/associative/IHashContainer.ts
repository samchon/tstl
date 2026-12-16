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
 * Interface of hash containers, which group their elements in buckets by key.
 *
 * A bucket holds the elements whose key hash, truncated to an integer, is
 * congruent to the bucket index modulo `bucket_count()`. The elements
 * themselves stay in a doubly linked list, so a rehash invalidates no
 * iterator, where C++ invalidates every iterator. After a rehash, the
 * `next()` of a bucket iterator moves as the ordinary iterator does.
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
   * Get the hash function of the keys.
   */
  hash_function(): Hasher<Key>;

  /**
   * Get the equivalence relation of the keys.
   */
  key_eq(): BinaryPredicator<Key>;

  /* ---------------------------------------------------------
        GETTERS
    --------------------------------------------------------- */
  /**
   * Get the index of the bucket for `key`.
   *
   * @param key Key to locate.
   */
  bucket(key: Key): number;

  /**
   * Get the number of buckets.
   */
  bucket_count(): number;

  /**
   * Count the elements in bucket `index`.
   *
   * Bucket `index` must exist.
   *
   * @param index Index of the bucket.
   */
  bucket_size(index: number): number;

  /**
   * Get the average number of elements per bucket.
   *
   * @returns `size() / bucket_count()`.
   */
  load_factor(): number;

  /**
   * Get the maximum load factor.
   *
   * Inserting an element that would bring the load factor above the maximum
   * first rehashes to at least twice the number of buckets and at least
   * `ceil(size() / max_load_factor())` buckets, counting `size()` before the
   * insertion. The load factor can then end above the maximum, where C++ keeps
   * `load_factor()` at most `max_load_factor()` after an insertion. A range
   * insertion into a `HashMultiMap` or `HashMultiSet`, also by `push()`,
   * `assign()`, `merge()` or a constructor, first links all its elements.
   * When the size then exceeds `bucket_count() * max_load_factor()`, even
   * after an empty range, it does what `reserve()` does for the larger of the
   * size and twice that product. Then it adds each element to the buckets as
   * an insertion of one element does. `HashMultiSet.push()` without arguments
   * does nothing. Defaults to 1.
   */
  max_load_factor(): number;

  /* ---------------------------------------------------------
        SETTERS
    --------------------------------------------------------- */
  /**
   * Set the maximum load factor.
   *
   * The call rehashes nothing; insertions rehash as `max_load_factor()`
   * describes.
   *
   * @param z New maximum load factor, a positive number.
   */
  max_load_factor(z: number): void;

  /**
   * Rehash to hold `n` elements without exceeding the maximum load factor.
   *
   * Does nothing when `n` elements fit within the maximum load factor, and
   * otherwise does what `rehash(ceil(n / max_load_factor()))` does.
   *
   * @param n Number of elements to hold.
   */
  reserve(n: number): void;

  /**
   * Rebuild the buckets with at least `n` buckets.
   *
   * The new bucket count is the largest of `ceil(n)`,
   * `ceil(size() / max_load_factor())` and 10, so it can be less than the
   * current one. The call rebuilds the buckets even when the count does not
   * change. A `HashMultiMap` or `HashMultiSet` instead does nothing when `n`
   * does not exceed `bucket_count()`. Unlike C++, it invalidates no iterator,
   * but bucket iterators stop following their bucket. Takes average time
   * linear in `size()` plus the old and new bucket counts.
   *
   * @param n Minimum number of buckets.
   */
  rehash(n: number): void;
}
