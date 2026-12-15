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
 * iterator except bucket iterators, where C++ invalidates every iterator.
 * The `next()` and `prev()` of a bucket iterator throw a native `TypeError`
 * once a rehash or `clear()` leaves no bucket at its index, also for
 * `end(index)`. Otherwise they throw {@link InvalidArgument} once its
 * element leaves the bucket, by an erasure or a rehash.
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
   * C++ leaves an index out of range undefined.
   *
   * @param index Index of the bucket.
   * @throws {@link OutOfRange} when `index` is not an integer in
   * `[0, bucket_count())`.
   */
  bucket_size(index: number): number;

  /**
   * Get the average number of elements per bucket.
   *
   * @returns `size() / bucket_count()`.
   */
  load_factor(): number;

  /**
   * Get the load factor that an insertion may not exceed.
   *
   * An insertion that would exceed it first rehashes to at least twice the
   * number of buckets. The initial value is 1.
   */
  max_load_factor(): number;

  /* ---------------------------------------------------------
        SETTERS
    --------------------------------------------------------- */
  /**
   * Set the load factor that an insertion may not exceed.
   *
   * The call rehashes nothing. The next insertion that would exceed `z`
   * rehashes.
   *
   * @param z New maximum load factor, a positive number.
   */
  max_load_factor(z: number): void;

  /**
   * Rehash to hold `n` elements without exceeding the maximum load factor.
   *
   * Rehashes to at least `ceil(n / max_load_factor())` buckets when `n`
   * exceeds `bucket_count() * max_load_factor()`, and does nothing otherwise.
   *
   * @param n Number of elements to hold.
   */
  reserve(n: number): void;

  /**
   * Rebuild the buckets with at least `n` buckets.
   *
   * The new bucket count is the largest of `n`,
   * `ceil(size() / max_load_factor())` and 10. The call rebuilds the buckets
   * even when the count does not change.
   *
   * @param n Minimum number of buckets.
   */
  rehash(n: number): void;
}
