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
 * Interface of the sets that index their elements in hash buckets.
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
   * Bucket `index` must exist and hold an element. Where C++ returns a
   * separate `local_iterator`, TSTL returns an iterator of the set's own
   * type, which is not the ordinary iterator to the element. It reads its
   * element as the ordinary iterator does, and the two are equal under
   * `equals()` either way. Its `next()` moves to the next element of the
   * bucket, and from the last to `end(index)`. Its `prev()` moves as the
   * ordinary iterator does, so it leaves the bucket. After an erasure or
   * `clear()` takes the element out of the bucket, or after any rehash, its
   * `next()` also moves as the ordinary iterator does.
   *
   * @param index Index of the bucket.
   * @returns Bucket iterator to the first element of the bucket.
   */
  begin(index: number): IHashSet.Iterator<Key, Unique, Source>;

  /**
   * @inheritDoc
   */
  end(): IHashSet.Iterator<Key, Unique, Source>;

  /**
   * Get the bucket iterator past the last element of bucket `index`.
   *
   * Bucket `index` must exist and hold an element. `[begin(index),
   * end(index))` traverses the elements of the bucket. The end of a bucket
   * reads as `end()` does and equals it under `equals()`, except that its
   * `next()` and `prev()` return the successor and the predecessor of the
   * element that followed the bucket's last element in traversal order when
   * the end was made.
   *
   * @param index Index of the bucket.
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
