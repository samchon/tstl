//================================================================

/**
 * @packageDocumentation
 * @module std.base
 */
//================================================================
import { IHashContainer } from "../../internal/container/associative/IHashContainer";
import { MapElementList } from "../../internal/container/associative/MapElementList";
import { Entry } from "../../utility/Entry";
import { IPair } from "../../utility/IPair";
import { MapContainer } from "./MapContainer";

/**
 * Interface of the maps that index their entries in hash buckets.
 *
 * @template T Type of the mapped values.
 * @template Unique `true` when the map keeps at most one entry per key.
 * @template Source Type of the implementing map.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface IHashMap<
  Key,
  T,
  Unique extends boolean,
  Source extends IHashMap<Key, T, Unique, Source>,
> extends MapContainer<
      Key,
      T,
      Unique,
      Source,
      IHashMap.Iterator<Key, T, Unique, Source>,
      IHashMap.ReverseIterator<Key, T, Unique, Source>
    >,
    IHashContainer<
      Key,
      Entry<Key, T>,
      Source,
      IHashMap.Iterator<Key, T, Unique, Source>,
      IHashMap.ReverseIterator<Key, T, Unique, Source>,
      IPair<Key, T>
    > {
  /* ---------------------------------------------------------
        ITERATORS
    --------------------------------------------------------- */
  /**
   * Get an iterator to the first entry.
   *
   * @returns Iterator to the first entry, or `end()` when the map is empty.
   */
  begin(): IHashMap.Iterator<Key, T, Unique, Source>;

  /**
   * Get a bucket iterator to the first entry of bucket `index`.
   *
   * Bucket `index` must exist and hold an entry. Where C++ returns a separate
   * `local_iterator`, TSTL returns an iterator of the map's own type, which
   * is not the ordinary iterator to the entry. It reads its entry as the
   * ordinary iterator does, and the two are equal under `equals()` either
   * way. Its `next()` moves to the next entry of the bucket, and from the
   * last to `end(index)`. Its `prev()` moves as the ordinary iterator does, so
   * it leaves the bucket. After an erasure or `clear()` takes the entry out of
   * the bucket, or after any rehash, its `next()` also moves as the ordinary
   * iterator does.
   *
   * @param index Index of the bucket.
   * @returns Bucket iterator to the first entry of the bucket.
   */
  begin(index: number): IHashMap.Iterator<Key, T, Unique, Source>;

  /**
   * Get the iterator past the last entry.
   */
  end(): IHashMap.Iterator<Key, T, Unique, Source>;

  /**
   * Get the bucket iterator past the last entry of bucket `index`.
   *
   * Bucket `index` must exist and hold an entry. `[begin(index), end(index))`
   * traverses the entries of the bucket. The end of a bucket reads as `end()`
   * does and equals it under `equals()`, except that its `next()` and `prev()`
   * return the successor and the predecessor of the entry that followed the
   * bucket's last entry in traversal order when the end was made.
   *
   * @param index Index of the bucket.
   */
  end(index: number): IHashMap.Iterator<Key, T, Unique, Source>;
}

/**
 * Iterator types of `IHashMap`.
 */
export namespace IHashMap {
  /**
   * Iterator over the entries of an `IHashMap`.
   *
   * @author Jeongho Nam <http://samchon.org>
   */
  export type Iterator<
    Key,
    T,
    Unique extends boolean,
    Source extends IHashMap<Key, T, Unique, Source>,
  > = MapElementList.Iterator<Key, T, Unique, Source>;

  /**
   * Reverse iterator over the entries of an `IHashMap`.
   *
   * @author Jeongho Nam <http://samchon.org>
   */
  export type ReverseIterator<
    Key,
    T,
    Unique extends boolean,
    Source extends IHashMap<Key, T, Unique, Source>,
  > = MapElementList.ReverseIterator<Key, T, Unique, Source>;
}
