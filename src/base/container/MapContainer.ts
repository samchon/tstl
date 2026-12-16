//================================================================

/**
 * @packageDocumentation
 * @module std.base
 */
//================================================================
import { IAssociativeContainer } from "../../internal/container/associative/IAssociativeContainer";
import { _Insert_arguments } from "../../internal/container/associative/_Insert_arguments";
import { _Is_iterator_of } from "../../internal/container/associative/_Is_iterator_of";
import { ILinearContainerBase } from "../../internal/container/linear/ILinearContainerBase";
import { BucketIterator } from "../../internal/hash/BucketIterator";
import { _Is_iterator_range } from "../../internal/iterator/_Is_iterator_range";
import { NativeArrayIterator } from "../../internal/iterator/disposable/NativeArrayIterator";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { Entry } from "../../utility/Entry";
import { IPair } from "../../utility/IPair";
import { Pair } from "../../utility/Pair";
import { Container } from "./Container";
import { IContainer } from "./IContainer";

/**
 * Base class for containers that associate keys with mapped values.
 *
 * Insertion copies the key and mapped value of an {@link IPair} into a new
 * {@link Entry}, whose `first` is the key and `second` the mapped value.
 *
 * Tree and hash maps keep their entries in a doubly linked list, so an iterator
 * other than a bucket iterator stays valid until its entry is erased.
 * `clear()`, `assign()` and the `merge()` of a multimap, which clears `source`,
 * leave the iterators they invalidate unmarked, so the checks that throw
 * {@link InvalidArgument} for an erased iterator miss them. Erasing through one
 * corrupts its map or throws {@link OutOfRange} or a native `TypeError`, and
 * inserting with one as the hint can do the same. Flat maps keep their entries
 * in a sorted array, and their iterators are positions in it.
 *
 * @template T Type of the mapped values.
 * @template Unique `true` when the map keeps at most one entry per key.
 * @template Source Type of the derived map.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export abstract class MapContainer<
    Key,
    T,
    Unique extends boolean,
    Source extends MapContainer<Key, T, Unique, Source, IteratorT, ReverseT>,
    IteratorT extends MapContainer.Iterator<
      Key,
      T,
      Unique,
      Source,
      IteratorT,
      ReverseT
    >,
    ReverseT extends MapContainer.ReverseIterator<
      Key,
      T,
      Unique,
      Source,
      IteratorT,
      ReverseT
    >,
  >
  extends Container<Entry<Key, T>, Source, IteratorT, ReverseT, IPair<Key, T>>
  implements
    IAssociativeContainer<
      Key,
      Entry<Key, T>,
      Source,
      IteratorT,
      ReverseT,
      IPair<Key, T>
    >
{
  /**
   * Storage of the entries in traversal order.
   */
  protected data_: ILinearContainerBase<
    Entry<Key, T>,
    Source,
    IteratorT,
    ReverseT
  >;

  /* ---------------------------------------------------------
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty map on the storage that `factory` creates.
   *
   * @param factory Creates the entry storage of the new map.
   */
  protected constructor(
    factory: (
      thisArg: Source,
    ) => ILinearContainerBase<Entry<Key, T>, Source, IteratorT, ReverseT>,
  ) {
    super();

    // A CLASS CANNOT STATE THAT ITS INSTANCES ARE OF ITS F-BOUNDED SOURCE TYPE
    const container: MapContainer<Key, T, Unique, Source, IteratorT, ReverseT> =
      this;
    this.data_ = factory(container as Source);
  }

  /**
   * Replace the entries with those in `[first, last)`.
   *
   * Not in C++. Erases every entry, then inserts the range as
   * `insert(first, last)` does, so a unique-key map keeps the first entry of
   * each key. `[first, last)` must not be a nonempty range of this map in a
   * flat map, whose entries the call erases before reading them, nor in a hash
   * map when `first` is a bucket iterator, whose bucket the call empties before
   * walking it.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  public assign<
    InputIterator extends Readonly<
      IForwardIterator<IPair<Key, T>, InputIterator>
    >,
  >(first: InputIterator, last: InputIterator): void {
    // INSERT
    this.clear();
    this.insert(first, last);
  }

  /**
   * Erase every entry.
   */
  public clear(): void {
    // TO BE ABSTRACT
    this.data_.clear();
  }

  /* =========================================================
        ACCESSORS
            - ITERATORS
            - ELEMENTS
    ============================================================
        ITERATOR
    --------------------------------------------------------- */
  /**
   * Find an entry whose key is equivalent to `key`.
   *
   * Takes `O(log N)` time in a tree or flat map, and average constant,
   * worst-case linear time in a hash map.
   *
   * @param key Key to search for.
   * @returns Iterator to the first such entry in traversal order, or `end()`
   * when there is none.
   */
  public abstract find(key: Key): IteratorT;

  /**
   * Get an iterator to the first entry.
   *
   * @returns Iterator to the first entry, or `end()` when the map is empty.
   */
  public begin(): IteratorT {
    return this.data_.begin();
  }

  /**
   * Get the iterator past the last entry.
   */
  public end(): IteratorT {
    return this.data_.end();
  }

  /* ---------------------------------------------------------
        ELEMENTS
    --------------------------------------------------------- */
  /**
   * Test whether an entry has a key equivalent to `key`.
   *
   * C++20 names this `contains()`. Takes the time of `find()`.
   *
   * @param key Key to search for.
   */
  public has(key: Key): boolean {
    return !this.find(key).equals(this.end());
  }

  /**
   * Count the entries whose key is equivalent to `key`.
   *
   * Takes the time of `find()`, plus time linear in the count in a multimap.
   *
   * @param key Key to search for.
   */
  public abstract count(key: Key): number;

  /**
   * Get the number of entries.
   */
  public size(): number {
    return this.data_.size();
  }

  /* =========================================================
        ELEMENTS I/O
            - INSERT
            - ERASE
            - UTILITY
            - POST-PROCESS
    ============================================================
        INSERT
    --------------------------------------------------------- */
  /**
   * Insert entries and return the new size.
   *
   * Not in C++; it mirrors `Array.prototype.push()`. Inserts the entries in
   * order as `insert(pair)` does, so a unique-key map skips an entry whose
   * key is already present.
   *
   * @param items Entries to insert.
   * @returns The number of entries after the insertion.
   */
  public push(...items: IPair<Key, T>[]): number {
    // INSERT BY RANGE
    const first: NativeArrayIterator<IPair<Key, T>> = new NativeArrayIterator(
      items,
      0,
    );
    const last: NativeArrayIterator<IPair<Key, T>> = new NativeArrayIterator(
      items,
      items.length,
    );

    this.insert(first, last);

    // RETURN SIZE
    return this.size();
  }

  /**
   * Insert an entry made of `key` and `val`.
   *
   * A unique-key map inserts nothing when an equivalent key is present. A
   * multimap inserts the entry after the entries with an equivalent key. Takes
   * `O(log N)` time in a tree map, linear time in a flat map, and average
   * constant, worst-case linear time in a `HashMap`. A `HashMultiMap` takes
   * average time linear in the number of entries with an equivalent key, where
   * C++ takes average constant time. Iterators stay valid, except the bucket
   * iterators whose entry a rehash moves to another bucket, and except in a
   * flat map, where each iterator at or after the insertion position keeps its
   * index, so it refers to another entry or lies at or past the end.
   *
   * @param key Key of the new entry.
   * @param val Mapped value of the new entry.
   * @returns In a unique-key map, a {@link Pair} of the iterator to the entry
   * with the key and whether the insertion took place; in a multimap, the
   * iterator to the new entry.
   */
  public abstract emplace(
    key: Key,
    val: T,
  ): MapContainer.InsertRet<Key, T, Unique, Source, IteratorT, ReverseT>;
  /**
   * Insert an entry made of `key` and `val`, suggesting `hint` as its place.
   *
   * `hint` must be an iterator of this map in `[begin(), end()]` that was not
   * erased; otherwise the call can also throw {@link OutOfRange} or a native
   * `TypeError`. A unique-key map inserts nothing when an equivalent key is
   * present. Takes the time of `emplace()`, plus, in a `HashMultiMap` given a
   * new key, time linear in the number of entries from `hint` to the end of a
   * run of equivalent keys that `hint` splits. A C++ `map` takes amortized
   * constant time when the entry goes just before the hint. Iterators stay
   * valid, except the bucket iterators whose entry a rehash moves to another
   * bucket, and except in a flat map, where each iterator at or after the
   * insertion position keeps its index, so it refers to another entry or lies
   * at or past the end.
   *
   * @param hint Position the new entry is suggested to precede.
   * @param key Key of the new entry.
   * @param val Mapped value of the new entry.
   * @returns Iterator to the new entry, or in a unique-key map to the entry
   * with an equivalent key.
   * @throws {@link InvalidArgument} when the map is to insert the entry just
   * before a position that belongs to another map or was erased from a tree
   * or hash map: `hint`, or in a hash multimap the end of the run of
   * equivalent keys that `hint` splits.
   */
  public abstract emplace_hint(hint: IteratorT, key: Key, val: T): IteratorT;

  /**
   * Insert an entry with the key and mapped value of `pair`.
   *
   * Does what `emplace(pair.first, pair.second)` does.
   *
   * @param pair Key and mapped value of the new entry.
   * @returns In a unique-key map, a {@link Pair} of the iterator to the entry
   * with the key and whether the insertion took place; in a multimap, the
   * iterator to the new entry.
   */
  public insert(
    pair: IPair<Key, T>,
  ): MapContainer.InsertRet<Key, T, Unique, Source, IteratorT, ReverseT>;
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
   * @returns Iterator to the new entry, or in a unique-key map to the entry
   * with an equivalent key.
   * @throws {@link InvalidArgument} when the map is to insert the entry just
   * before a position that belongs to another map or was erased from a tree
   * or hash map: `hint`, or in a hash multimap the end of the run of
   * equivalent keys that `hint` splits.
   */
  public insert(hint: IteratorT, pair: IPair<Key, T>): IteratorT;
  /**
   * Insert the entries in `[first, last)`.
   *
   * Inserts each entry in order as `insert(pair)` does, so a unique-key map
   * skips an entry whose key is already present. As in C++, `[first, last)`
   * must not lie in this map: a tree multimap can then loop forever, and a flat
   * multimap can insert entries other than those of the range. A flat map takes
   * `O(M (N + M))` time for `M` entries, where C++ `flat_map` takes
   * `O(N + M log M)`.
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
    ...args: _Insert_arguments<IPair<Key, T>, IteratorT>
  ):
    | MapContainer.InsertRet<Key, T, Unique, Source, IteratorT, ReverseT>
    | IteratorT
    | undefined {
    if (args.length === 1) return this.emplace(args[0].first, args[0].second);
    else if (!_Is_iterator_range(args))
      return this.emplace_hint(args[0], args[1].first, args[1].second);

    this._Insert_by_range(args[0], args[1]);
    return undefined;
  }

  /**
   * Insert the entries in `[first, last)`.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  protected abstract _Insert_by_range<
    InputIterator extends Readonly<
      IForwardIterator<IPair<Key, T>, InputIterator>
    >,
  >(first: InputIterator, last: InputIterator): void;

  /* ---------------------------------------------------------
        ERASE
    --------------------------------------------------------- */
  /**
   * Erase the entries whose key is equivalent to `key`.
   *
   * Takes `O((K + 1) log N)` time in a tree map, for `K` erased entries, where
   * C++ takes `O(log N + K)`. Takes linear time in a flat map, average
   * constant, worst-case linear time in a `HashMap`, and average `O(K^2 + 1)`
   * time in a `HashMultiMap`, where C++ takes average `O(K + 1)`. Only
   * iterators to the erased entries become invalid, except in a flat map, where
   * each iterator at or after the first erased position keeps its index and
   * then refers to another entry, to the end or past the end.
   *
   * @param key Key to search for.
   * @returns The number of erased entries.
   */
  public erase(key: Key): number;

  /**
   * Erase the entry at `it`.
   *
   * Erasing `end()`, or a flat map's iterator past the end, erases nothing and
   * returns `end()`, where C++ leaves it undefined. Takes `O(log N)` time in a
   * tree map, where C++ takes amortized constant time. Takes linear time in a
   * flat map, average constant, worst-case linear time in a `HashMap`, and in a
   * `HashMultiMap` average time linear in the number of entries with a key
   * equivalent to that of `it`, where C++ takes average constant time. Only
   * iterators to the erased entry become invalid, except in a flat map, where
   * each iterator at or after `it` keeps its index and then refers to another
   * entry, to the end or past the end.
   *
   * An iterator of another map is taken as a key: the call erases as
   * `erase(key)` does and returns the number of erased entries, not an
   * iterator. Under {@link less}, such an iterator compares equivalent to
   * keys unrelated to it, every number key among them, so a tree or flat map
   * then erases one of those entries, and a multimap the run of them that
   * `find()` reaches.
   *
   * @param it Iterator to the entry, or a bucket iterator of a hash map.
   * @returns Iterator to the entry that followed the erased one in traversal
   * order, or `end()`.
   * @throws {@link InvalidArgument} when `it` was already erased from a tree
   * or hash map.
   * @throws {@link OutOfRange} when a flat map gets an iterator before
   * `begin()`.
   */
  public erase(it: IteratorT): IteratorT;

  /**
   * Erase the entries in `[begin, end)`.
   *
   * `[begin, end)` must be a valid range of this map. In a tree or hash map,
   * when `begin` is a valid iterator to an entry of this map, an `end` of
   * another map or one that precedes `begin`, in a range bounded by no bucket
   * iterator, makes the call throw {@link OutOfRange} or a native `TypeError`
   * and leaves the map corrupt. An `end` of another map leaves that map corrupt
   * too.
   *
   * Takes `O(K log N)` time for `K` erased entries in a tree map, where C++
   * takes `O(log N + K)`. Takes linear time in a flat map, average `O(K)` time
   * in a `HashMap`, and in a `HashMultiMap` average time linear in the number
   * of entries with a key equivalent to that of each erased entry, so `O(K^2)`
   * for `K` entries with equivalent keys, where C++ takes average `O(K)`. When
   * `begin` or `end` is a bucket iterator of a hash map, the call erases one by
   * one the entries `begin` visits through `next()` before it reaches `end`.
   * Only iterators to the erased entries become invalid, except in a flat map,
   * where each iterator at or after `begin` keeps its index and then refers to
   * another entry, to the end or past the end.
   *
   * @param begin Start of the range.
   * @param end End of the range.
   * @returns `end`, or in a flat map, the position of `begin`, which now
   * holds the entry `end` referred to.
   * @throws {@link InvalidArgument} when `begin`, or in a flat map `end`,
   * belongs to another map; when `begin` was erased from a tree or hash map;
   * when the call moves a bucket iterator whose entry has left its bucket; or
   * when a range bounded by a bucket iterator reaches an end before `end`.
   * @throws {@link RangeError} when `begin` follows `end` in a flat map that
   * owns both, unless `begin` lies before `begin()`.
   * @throws {@link OutOfRange} when `begin` of a flat map lies before
   * `begin()`, and the map owns `begin` and `end`.
   */
  public erase(begin: IteratorT, end: IteratorT): IteratorT;

  public erase(
    ...args: [key: Key] | [it: IteratorT] | [begin: IteratorT, end: IteratorT]
  ): number | IteratorT {
    if (args.length === 2)
      return BucketIterator.erase(args[0], args[1], (first, last) =>
        this._Erase_by_range(first, last),
      );
    const [value]: [key: Key] | [it: IteratorT] = args;
    return _Is_iterator_of(this, value)
      ? this._Erase_by_range(BucketIterator.base(value))
      : this._Erase_by_key(value);
  }

  /**
   * Erase the entries whose key is equivalent to `key`.
   *
   * @param key Key to search for.
   * @returns The number of erased entries.
   */
  protected abstract _Erase_by_key(key: Key): number;

  /**
   * Erase the entries in `[first, last)` from the storage and the index.
   *
   * Erasing from `end()` erases nothing.
   *
   * @param first Start of the range; not a bucket iterator.
   * @param last End of the range. Defaults to the successor of `first`.
   * @returns Iterator to the entry that followed the range, or `end()`.
   * @throws {@link InvalidArgument} when `first`, or in a flat map `last`,
   * belongs to another map, or when `first` was erased from a tree or hash
   * map.
   * @throws {@link RangeError} when `first` follows `last` in a flat map that
   * owns both, unless `first` lies before `begin()`.
   * @throws {@link OutOfRange} when `first` of a flat map lies before
   * `begin()`, and the map owns `first` and `last`.
   */
  protected _Erase_by_range(
    first: IteratorT,
    last: IteratorT = first.next(),
  ): IteratorT {
    // ERASE
    const it: IteratorT = this.data_.erase(first, last);
    if (first.equals(this.data_.end())) return it; // ERASING END() IS A NO-OP

    // POST-PROCESS
    this._Handle_erase(first, last);

    return it;
  }

  /* ---------------------------------------------------------
        UTILITY
    --------------------------------------------------------- */
  /**
   * Exchange the entries of this map and `obj`.
   *
   * The orderings, or the hash functions, equivalence relations and maximum
   * load factors, are exchanged too. Iterators stay valid and then belong to
   * the other map.
   *
   * @param obj Map to exchange with.
   */
  public abstract swap(obj: Source): void;

  /**
   * Transfer the entries of `source` into this map.
   *
   * A unique-key map leaves in `source` each entry whose key it already has; a
   * multimap takes every entry. A multimap must not merge itself: the call then
   * empties a hash or flat multimap and never returns in a nonempty tree
   * multimap. This map inserts each entry anew and erases it from `source`, so
   * iterators to the transferred entries become invalid. C++ tree maps relink
   * the nodes instead, so those iterators refer into this map. C++ hash maps
   * also relink them, but invalidate those iterators, and C++ flat maps have no
   * `merge()`. A multimap costs one insertion per entry of `source`. A
   * unique-key map costs one lookup per entry of `source`, plus one insertion
   * and one erasure per transferred entry.
   *
   * @param source Map whose entries are transferred.
   */
  public abstract merge(source: Source): void;

  /* ---------------------------------------------------------
        POST-PROCESS
    --------------------------------------------------------- */
  /**
   * Index the entries in `[first, last)` just added to the storage.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  protected abstract _Handle_insert(first: IteratorT, last: IteratorT): void;

  /**
   * Remove the entries in `[first, last)` from the index after erasure.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  protected abstract _Handle_erase(first: IteratorT, last: IteratorT): void;
}

/**
 * Type utilities for MapContainer.
 */
export namespace MapContainer {
  /**
   * Result of inserting one entry with `insert()` or `emplace()`.
   *
   * A unique-key map returns a {@link Pair} of the iterator and whether the
   * insertion took place; a multimap returns the iterator alone.
   */
  export type InsertRet<
    Key,
    T,
    Unique extends boolean,
    SourceT extends MapContainer<Key, T, Unique, SourceT, IteratorT, Reverse>,
    IteratorT extends Iterator<Key, T, Unique, SourceT, IteratorT, Reverse>,
    Reverse extends ReverseIterator<
      Key,
      T,
      Unique,
      SourceT,
      IteratorT,
      Reverse
    >,
  > = Unique extends true ? Pair<IteratorT, boolean> : IteratorT;

  /**
   * Iterator over the entries of a `MapContainer`.
   *
   * Reads the key as `first`, and reads or writes the mapped value as
   * `second`.
   *
   * @author Jeongho Nam <http://samchon.org>
   */
  export type Iterator<
    Key,
    T,
    Unique extends boolean,
    SourceT extends MapContainer<Key, T, Unique, SourceT, IteratorT, ReverseT>,
    IteratorT extends Iterator<Key, T, Unique, SourceT, IteratorT, ReverseT>,
    ReverseT extends ReverseIterator<
      Key,
      T,
      Unique,
      SourceT,
      IteratorT,
      ReverseT
    >,
  > = IteratorBase<Key, T> &
    Readonly<
      IContainer.Iterator<
        Entry<Key, T>,
        SourceT,
        IteratorT,
        ReverseT,
        IPair<Key, T>
      >
    >;

  /**
   * Reverse iterator over the entries of a `MapContainer`.
   *
   * Reads the key as `first`, and reads or writes the mapped value as
   * `second`.
   *
   * @author Jeongho Nam <http://samchon.org>
   */
  export type ReverseIterator<
    Key,
    T,
    Unique extends boolean,
    SourceT extends MapContainer<Key, T, Unique, SourceT, IteratorT, ReverseT>,
    IteratorT extends Iterator<Key, T, Unique, SourceT, IteratorT, ReverseT>,
    ReverseT extends ReverseIterator<
      Key,
      T,
      Unique,
      SourceT,
      IteratorT,
      ReverseT
    >,
  > = IteratorBase<Key, T> &
    Readonly<
      IContainer.ReverseIterator<
        Entry<Key, T>,
        SourceT,
        IteratorT,
        ReverseT,
        IPair<Key, T>
      >
    >;

  /**
   * Accessors an iterator adds for the key and mapped value of its entry.
   */
  interface IteratorBase<Key, T> {
    /**
     * Key of the entry.
     */
    readonly first: Key;

    /**
     * Mapped value of the entry.
     */
    second: T;
  }
}
