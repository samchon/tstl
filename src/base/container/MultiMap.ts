//================================================================

/**
 * @packageDocumentation
 * @module std.base
 */
//================================================================
import { _Insert_arguments } from "../../internal/container/associative/_Insert_arguments";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { IPair } from "../../utility/IPair";
import { MapContainer } from "./MapContainer";

/**
 * Base class for maps that allow multiple entries with equivalent keys.
 *
 * Entries with equivalent keys are adjacent in traversal order, in the order
 * of their insertion.
 *
 * @template T Type of the mapped values.
 * @template Source Type of the derived map.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export abstract class MultiMap<
  Key,
  T,
  Source extends MultiMap<Key, T, Source, Iterator, Reverse>,
  Iterator extends MultiMap.Iterator<Key, T, Source, Iterator, Reverse>,
  Reverse extends MultiMap.ReverseIterator<Key, T, Source, Iterator, Reverse>,
> extends MapContainer<Key, T, false, Source, Iterator, Reverse> {
  /* ---------------------------------------------------------
        INSERT
    --------------------------------------------------------- */
  /**
   * Insert an entry made of `key` and `value`.
   *
   * The entry goes after the entries with an equivalent key. A tree or flat map
   * inserts it at its sorted position. A hash map appends an entry without an
   * equivalent key to the end of the traversal order. Takes `O(log N)` time in
   * a tree map and linear time in a flat map. In a hash map, it takes average
   * time linear in the number of entries with an equivalent key, where C++
   * takes average constant time. Iterators stay valid, except the bucket
   * iterators whose entry a rehash moves to another bucket, and except in a
   * flat map, where each iterator at or after the insertion position keeps its
   * index, so it refers to another entry or lies at or past the end.
   *
   * @param key Key of the new entry.
   * @param value Mapped value of the new entry.
   * @returns Iterator to the new entry.
   */
  public abstract emplace(key: Key, value: T): Iterator;

  /**
   * Insert an entry made of `key` and `val`, suggesting `hint` as its place.
   *
   * A tree or flat map inserts before `hint` when the key sorts strictly
   * between the predecessor of `hint` and `hint`, and otherwise inserts as
   * `emplace()` does. A C++ `multimap` inserts as close before `hint` as the
   * order allows, which includes positions among equivalent entries.
   *
   * A hash map inserts an entry with an equivalent key after the last such
   * entry, ignoring `hint`. It inserts any other entry before `hint` in
   * traversal order. When `hint` and its predecessor have equivalent keys, it
   * inserts after their run of equivalent entries instead.
   *
   * `hint` must be an iterator of this map in `[begin(), end()]` that was not
   * erased; otherwise the call can also throw {@link OutOfRange} or a native
   * `TypeError`. Takes the time of `emplace()`, plus, in a hash map given a new
   * key, time linear in the number of entries from `hint` to the end of a run
   * of equivalent keys that `hint` splits. A C++ `multimap` takes amortized
   * constant time when the entry goes just before the hint. Iterators stay
   * valid, except the bucket iterators whose entry a rehash moves to another
   * bucket, and except in a flat map, where each iterator at or after the
   * insertion position keeps its index, so it refers to another entry or lies
   * at or past the end.
   *
   * @param hint Position the new entry is suggested to precede.
   * @param key Key of the new entry.
   * @param val Mapped value of the new entry.
   * @returns Iterator to the new entry.
   * @throws {@link InvalidArgument} when the map is to insert the entry just
   * before a position that belongs to another map or was erased from a tree
   * or hash map: `hint`, or in a hash multimap the end of the run of
   * equivalent keys that `hint` splits.
   */
  public abstract emplace_hint(hint: Iterator, key: Key, val: T): Iterator;

  /**
   * Insert an entry with the key and mapped value of `pair`.
   *
   * Does what `emplace(pair.first, pair.second)` does.
   *
   * @param pair Key and mapped value of the new entry.
   * @returns Iterator to the new entry.
   */
  public insert(pair: IPair<Key, T>): Iterator;

  /**
   * Insert an entry with the key and mapped value of `pair`, near `hint`.
   *
   * Does what `emplace_hint(hint, pair.first, pair.second)` does, so `hint`
   * must be an iterator of this map in `[begin(), end()]` that was not erased.
   * A `pair` with a `next` method, such as a map iterator, makes the call
   * insert the range `[hint, pair)` and return `undefined` instead.
   *
   * @param hint Position the new entry is suggested to precede.
   * @param pair Key and mapped value of the new entry.
   * @returns Iterator to the new entry.
   * @throws {@link InvalidArgument} when the map is to insert the entry just
   * before a position that belongs to another map or was erased from a tree
   * or hash map: `hint`, or in a hash multimap the end of the run of
   * equivalent keys that `hint` splits.
   */
  public insert(hint: Iterator, pair: IPair<Key, T>): Iterator;

  /**
   * Insert the entries in `[first, last)`.
   *
   * Inserts each entry in order as `emplace()` does. As in C++, `[first, last)`
   * must not lie in this map: a tree multimap can then loop forever, and a flat
   * multimap can insert entries other than those of the range. In a flat map
   * this takes `O(M (N + M))` time for `M` entries, where C++ `flat_multimap`
   * takes `O(N + M log M)`.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  public insert<
    InputIterator extends Readonly<
      IForwardIterator<IPair<Key, T>, InputIterator>
    >,
  >(first: InputIterator, last: InputIterator): void;

  public insert(
    ...args: _Insert_arguments<IPair<Key, T>, Iterator>
  ): Iterator | undefined {
    // AN OVERLOAD IMPLEMENTATION IS NOT CALLABLE, SO RESTORE ITS SIGNATURE
    return (
      super.insert as (
        ...args: _Insert_arguments<IPair<Key, T>, Iterator>
      ) => Iterator | undefined
    )(...args);
  }

  /* ---------------------------------------------------------
        ERASE
    --------------------------------------------------------- */
  /**
   * Test whether two keys are equivalent under the map's relation.
   *
   * @param x First key.
   * @param y Second key.
   */
  protected abstract _Key_eq(x: Key, y: Key): boolean;

  /**
   * Erase the entries whose key is equivalent to `key`.
   *
   * Erases the run of such entries that starts at `find(key)`.
   *
   * @param key Key to search for.
   * @returns The number of erased entries.
   */
  protected _Erase_by_key(key: Key): number {
    const first: Iterator = this.find(key);
    if (first.equals(this.end())) return 0;

    let last: Iterator = first.next();
    let ret: number = 1;

    while (!last.equals(this.end()) && this._Key_eq(key, last.first)) {
      last = last.next();
      ++ret;
    }
    this._Erase_by_range(first, last);
    return ret;
  }

  /* ---------------------------------------------------------
        UTILITY
    --------------------------------------------------------- */
  /**
   * Transfer every entry of `source` into this map.
   *
   * `source` must not be this map: merging a hash or flat multimap into itself
   * empties it, and merging a nonempty tree multimap into itself never returns.
   * This map inserts each entry as `emplace()` does and clears `source`, so
   * iterators to the transferred entries become invalid. C++ `multimap` relinks
   * the nodes instead, so those iterators refer into this map. C++
   * `unordered_multimap` also relinks them, but invalidates those iterators,
   * and C++ `flat_multimap` has no `merge()`. Costs one insertion per entry of
   * `source`.
   *
   * @param source Map whose entries are transferred.
   */
  public merge(source: Source): void {
    this.insert(source.begin(), source.end());
    source.clear();
  }
}

/**
 * Type utilities for MultiMap.
 */
export namespace MultiMap {
  /**
   * Iterator over the entries of a `MultiMap`.
   *
   * @author Jeongho Nam <http://samchon.org>
   */
  export type Iterator<
    Key,
    T,
    SourceT extends MultiMap<Key, T, SourceT, IteratorT, ReverseT>,
    IteratorT extends Iterator<Key, T, SourceT, IteratorT, ReverseT>,
    ReverseT extends ReverseIterator<Key, T, SourceT, IteratorT, ReverseT>,
  > = MapContainer.Iterator<Key, T, false, SourceT, IteratorT, ReverseT>;

  /**
   * Reverse iterator over the entries of a `MultiMap`.
   *
   * @author Jeongho Nam <http://samchon.org>
   */
  export type ReverseIterator<
    Key,
    T,
    SourceT extends MultiMap<Key, T, SourceT, IteratorT, ReverseT>,
    IteratorT extends Iterator<Key, T, SourceT, IteratorT, ReverseT>,
    ReverseT extends ReverseIterator<Key, T, SourceT, IteratorT, ReverseT>,
  > = MapContainer.ReverseIterator<Key, T, false, SourceT, IteratorT, ReverseT>;
}
