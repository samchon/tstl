//================================================================

/**
 * @packageDocumentation
 * @module std.base
 */
//================================================================
import { IHashContainer } from "../../internal/container/associative/IHashContainer";
import { SetElementList } from "../../internal/container/associative/SetElementList";
import { SetContainer } from "./SetContainer";

/**
 * Interface of hash sets, which group their elements in buckets by key hash.
 *
 * @template Unique `true` when equivalent keys are unique, `false` when the
 * set permits them.
 * @template Source Derived set type.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface IHashSet<
  Key,
  Unique extends boolean,
  Source extends IHashSet<Key, Unique, Source>,
> extends SetContainer<
      Key,
      Unique,
      Source,
      IHashSet.Iterator<Key, Unique, Source>,
      IHashSet.ReverseIterator<Key, Unique, Source>
    >,
    IHashContainer<
      Key,
      Key,
      Source,
      IHashSet.Iterator<Key, Unique, Source>,
      IHashSet.ReverseIterator<Key, Unique, Source>,
      Key
    > {
  /* ---------------------------------------------------------
        ITERATORS
    --------------------------------------------------------- */
  /**
   * @inheritDoc
   */
  begin(): IHashSet.Iterator<Key, Unique, Source>;

  /**
   * Get a bucket iterator to the first element of bucket `index`.
   *
   * A bucket iterator has the type of the set's iterator, where C++ has a
   * separate `local_iterator`, and reads as the iterator to its element.
   * Its `next()` and `prev()` move within the bucket, in bucket order. Its
   * `equals()` compares the elements pointed to, so it returns `true` for
   * the set's iterator to the same element, while that iterator's `equals()`
   * returns `false` for the bucket iterator. Once its element leaves the
   * bucket, by an erasure or a rehash, its `next()` and `prev()` throw
   * {@link InvalidArgument}. Once a rehash or `clear()` leaves no bucket at
   * `index`, they throw a native `TypeError` instead, as do those of
   * `end(index)`.
   *
   * @param index Index of the bucket.
   * @returns A bucket iterator to the first element of the bucket, or
   * `end(index)` when the bucket is empty.
   * @throws {@link OutOfRange} when `index` is not an integer in
   * `[0, bucket_count())`.
   */
  begin(index: number): IHashSet.Iterator<Key, Unique, Source>;

  /**
   * @inheritDoc
   */
  end(): IHashSet.Iterator<Key, Unique, Source>;

  /**
   * Get the bucket iterator past the last element of bucket `index`.
   *
   * The returned iterator reads as `end()`. `[begin(index), end(index))`
   * visits the elements of the bucket.
   *
   * @param index Index of the bucket.
   * @throws {@link OutOfRange} when `index` is not an integer in
   * `[0, bucket_count())`.
   */
  end(index: number): IHashSet.Iterator<Key, Unique, Source>;
}

/**
 * Types of {@link IHashSet}.
 */
export namespace IHashSet {
  /**
   * Iterator over the elements of a hash set.
   *
   * @author Jeongho Nam <http://samchon.org>
   */
  export type Iterator<
    Key,
    Unique extends boolean,
    Source extends IHashSet<Key, Unique, Source>,
  > = SetElementList.Iterator<Key, Unique, Source>;

  /**
   * Reverse iterator over the elements of a hash set.
   *
   * @author Jeongho Nam <http://samchon.org>
   */
  export type ReverseIterator<
    Key,
    Unique extends boolean,
    Source extends IHashSet<Key, Unique, Source>,
  > = SetElementList.ReverseIterator<Key, Unique, Source>;
}
