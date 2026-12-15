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
   * Where C++ returns a separate `local_iterator`, TSTL returns an iterator
   * of the map's own type. It reads its entry as an ordinary iterator does,
   * but its `next()` and `prev()` move within the bucket, whose end lies
   * before its first entry and after its last. Its `equals()` compares the
   * entries pointed to, so it returns `true` for the ordinary iterator to the
   * same entry, and the end of a bucket equals `end()`. An ordinary
   * iterator's `equals()` returns `false` for a bucket iterator. Once its
   * entry leaves the bucket, by an erasure or a rehash, its `next()` and
   * `prev()` throw {@link InvalidArgument}. Once a rehash or `clear()` leaves
   * no bucket at `index`, they throw a native `TypeError` instead, as do
   * those of `end(index)`.
   *
   * @param index Index of the bucket.
   * @returns Bucket iterator to the first entry of the bucket, or
   * `end(index)` when the bucket is empty.
   * @throws {@link OutOfRange} when `index` is not an integer in
   * `[0, bucket_count())`.
   */
  begin(index: number): IHashMap.Iterator<Key, T, Unique, Source>;

  /**
   * Get the iterator past the last entry.
   */
  end(): IHashMap.Iterator<Key, T, Unique, Source>;

  /**
   * Get the bucket iterator past the last entry of bucket `index`.
   *
   * `[begin(index), end(index))` traverses the entries of the bucket. The end
   * of a bucket reads as `end()` does.
   *
   * @param index Index of the bucket.
   * @throws {@link OutOfRange} when `index` is not an integer in
   * `[0, bucket_count())`.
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
