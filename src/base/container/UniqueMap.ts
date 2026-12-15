//================================================================

/**
 * @packageDocumentation
 * @module std.base
 */
//================================================================
import { _Insert_arguments } from "../../internal/container/associative/_Insert_arguments";
import { _Is_iterator_type } from "../../internal/container/associative/_Is_iterator_type";
import { ErrorGenerator } from "../../internal/exception/ErrorGenerator";
import { BucketIterator } from "../../internal/hash/BucketIterator";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { Entry } from "../../utility/Entry";
import { IPair } from "../../utility/IPair";
import { Pair } from "../../utility/Pair";
import { MapContainer } from "./MapContainer";

/**
 * Base class for maps that keep at most one entry per equivalent key.
 *
 * @template T Type of the mapped values.
 * @template Source Type of the derived map.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export abstract class UniqueMap<
  Key,
  T,
  Source extends UniqueMap<Key, T, Source, Iterator, Reverse>,
  Iterator extends UniqueMap.Iterator<Key, T, Source, Iterator, Reverse>,
  Reverse extends UniqueMap.ReverseIterator<Key, T, Source, Iterator, Reverse>,
> extends MapContainer<Key, T, true, Source, Iterator, Reverse> {
  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Count the entries whose key is equivalent to `key`.
   *
   * Takes the time of `find()`.
   *
   * @param key Key to search for.
   * @returns 1 when such an entry exists, otherwise 0.
   */
  public count(key: Key): number {
    return this.find(key).equals(this.end()) ? 0 : 1;
  }

  /**
   * Get the mapped value of the entry whose key is equivalent to `key`.
   *
   * TSTL's name for C++ `at()`. Takes the time of `find()`.
   *
   * The exception message holds an absent `key` as a string, so an absent
   * key without a string form, such as a symbol or an object made by
   * `Object.create(null)`, throws a native `TypeError` instead.
   *
   * @param key Key to search for.
   * @throws {@link OutOfRange} when no key is equivalent to `key`.
   */
  public get(key: Key): T {
    const it: Iterator = this.find(key);
    if (it.equals(this.end()))
      throw ErrorGenerator.key_nout_found(this, "get", key);

    return it.second;
  }

  /**
   * Get the mapped value of `key`, inserting one from `generator` if absent.
   *
   * Not in C++. Calls `generator` only when no key is equivalent to `key`.
   * Takes the time of `find()`, plus that of `emplace()` on insertion.
   *
   * @param key Key to search for.
   * @param generator Creates the mapped value to insert.
   * @returns The existing or inserted mapped value.
   */
  public take(key: Key, generator: () => T): T {
    const it: Iterator = this.find(key);
    return it.equals(this.end())
      ? this.emplace(key, generator()).first.second
      : it.second;
  }

  /**
   * Insert an entry or assign the mapped value of the existing one.
   *
   * Not in C++; it calls `insert_or_assign()` and discards the result.
   *
   * @param key Key of the entry.
   * @param val Mapped value to insert or assign.
   */
  public set(key: Key, val: T): void {
    this.insert_or_assign(key, val);
  }

  /* ---------------------------------------------------------
        INSERT
    --------------------------------------------------------- */
  /**
   * Insert an entry made of `key` and `value` unless the key is present.
   *
   * Takes `O(log N)` time in a tree map, linear time in a flat map, and
   * average constant, worst-case linear time in a hash map. Iterators stay
   * valid, except the bucket iterators whose entry a rehash moves to another
   * bucket, and except in a flat map, where each iterator at or after the
   * insertion position keeps its index and then refers to another entry.
   *
   * @param key Key of the new entry.
   * @param value Mapped value of the new entry.
   * @returns {@link Pair} of the iterator to the entry with an equivalent key
   * and `true` when the entry was inserted, or `false` when one existed.
   */
  public abstract emplace(key: Key, value: T): Pair<Iterator, boolean>;

  /**
   * Insert an entry made of `key` and `val`, suggesting `hint` as its place.
   *
   * A tree or flat map inserts before `hint` when the key sorts strictly
   * between the predecessor of `hint` and `hint`, and otherwise inserts as
   * `emplace()` does. A hash map inserts before `hint` in traversal order.
   * `hint` must be an iterator of this map that was not erased; otherwise the
   * call can also throw {@link OutOfRange} or a native `TypeError`. Inserts
   * nothing when an equivalent key is present. Takes the time of `emplace()`.
   * A C++ `map` takes amortized constant time when the entry goes just before
   * the hint. Iterators stay valid, except the bucket iterators whose entry a
   * rehash moves to another bucket, and except in a flat map, where each
   * iterator at or after the insertion position keeps its index and then
   * refers to another entry.
   *
   * @param hint Position the new entry is suggested to precede.
   * @param key Key of the new entry.
   * @param val Mapped value of the new entry.
   * @returns Iterator to the new entry, or to the entry with an equivalent
   * key.
   * @throws {@link InvalidArgument} when the map is to insert the entry just
   * before a `hint` that belongs to another map or was erased from a tree or
   * hash map.
   */
  public abstract emplace_hint(hint: Iterator, key: Key, val: T): Iterator;

  /**
   * Insert an entry with the key and mapped value of `pair`.
   *
   * Does what `emplace(pair.first, pair.second)` does, so it inserts nothing
   * when an equivalent key is present.
   *
   * @param pair Key and mapped value of the new entry.
   * @returns {@link Pair} of the iterator to the entry with an equivalent key
   * and `true` when the entry was inserted, or `false` when one existed.
   */
  public insert(pair: IPair<Key, T>): Pair<Iterator, boolean>;

  /**
   * Insert an entry with the key and mapped value of `pair`, near `hint`.
   *
   * Does what `emplace_hint(hint, pair.first, pair.second)` does, so it
   * inserts nothing when an equivalent key is present, and `hint` must be an
   * iterator of this map that was not erased.
   *
   * @param hint Position the new entry is suggested to precede.
   * @param pair Key and mapped value of the new entry.
   * @returns Iterator to the new entry, or to the entry with an equivalent
   * key.
   * @throws {@link InvalidArgument} when the map is to insert the entry just
   * before a `hint` that belongs to another map or was erased from a tree or
   * hash map.
   */
  public insert(hint: Iterator, pair: IPair<Key, T>): Iterator;

  /**
   * Insert the entries in `[first, last)`.
   *
   * Inserts each entry in order as `emplace()` does, skipping an entry whose
   * key is already present or appeared earlier in the range. In a flat map
   * this takes `O(M (N + M))` time for `M` entries, where C++ `flat_map`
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
  ): Pair<Iterator, boolean> | Iterator | undefined {
    // AN OVERLOAD IMPLEMENTATION IS NOT CALLABLE, SO RESTORE ITS SIGNATURE
    return (
      super.insert as (
        ...args: _Insert_arguments<IPair<Key, T>, Iterator>
      ) => Pair<Iterator, boolean> | Iterator | undefined
    )(...args);
  }

  /**
   * Insert the entries in `[first, last)` one at a time with `emplace()`.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  protected _Insert_by_range<
    InputIterator extends Readonly<
      IForwardIterator<IPair<Key, T>, InputIterator>
    >,
  >(first: InputIterator, last: InputIterator): void {
    for (let it: InputIterator = first; !it.equals(last); it = it.next())
      this.emplace(it.value.first, it.value.second);
  }

  /* ---------------------------------------------------------
        ASSIGNS
    --------------------------------------------------------- */
  /**
   * Insert an entry, or assign `value` to the entry with an equivalent key.
   *
   * Takes the time of `emplace()`.
   *
   * @param key Key of the entry.
   * @param value Mapped value to insert or assign.
   * @returns {@link Pair} of the iterator to the entry and `true` when the
   * entry was inserted, or `false` when the value was assigned.
   */
  public insert_or_assign(key: Key, value: T): Pair<Iterator, boolean>;

  /**
   * Insert an entry near `hint`, or assign `value` to the existing one.
   *
   * `hint` must be an iterator of this map that was not erased. Takes the
   * time of `emplace_hint()`.
   *
   * @param hint Position the new entry is suggested to precede.
   * @param key Key of the entry.
   * @param value Mapped value to insert or assign.
   * @returns Iterator to the inserted or assigned entry.
   * @throws {@link InvalidArgument} when the map is to insert the entry just
   * before a `hint` that belongs to another map or was erased from a tree or
   * hash map.
   */
  public insert_or_assign(hint: Iterator, key: Key, value: T): Iterator;

  public insert_or_assign(
    ...args: [key: Key, value: T] | [hint: Iterator, key: Key, value: T]
  ): Pair<Iterator, boolean> | Iterator {
    if (args.length === 2)
      return this._Insert_or_assign_with_key_value(args[0], args[1]);
    return this._Insert_or_assign_with_hint(args[0], args[1], args[2]);
  }

  /**
   * Insert an entry, or assign `value` to the existing one.
   *
   * @param key Key of the entry.
   * @param value Mapped value to insert or assign.
   * @returns {@link Pair} of the iterator to the entry and whether the entry
   * was inserted.
   */
  private _Insert_or_assign_with_key_value(
    key: Key,
    value: T,
  ): Pair<Iterator, boolean> {
    const ret: Pair<Iterator, boolean> = this.emplace(key, value);
    if (!ret.second) ret.first.second = value;

    return ret;
  }

  /**
   * Insert an entry near `hint`, or assign `value` to the existing one.
   *
   * @param hint Position the new entry is suggested to precede.
   * @param key Key of the entry.
   * @param value Mapped value to insert or assign.
   * @returns Iterator to the inserted or assigned entry.
   */
  private _Insert_or_assign_with_hint(
    hint: Iterator,
    key: Key,
    value: T,
  ): Iterator {
    const ret: Iterator = this.emplace_hint(hint, key, value);
    if (ret.second !== value) ret.second = value;

    return ret;
  }

  /* ---------------------------------------------------------
        ERASE
    --------------------------------------------------------- */
  /**
   * Erase the entry whose key is equivalent to `key`, and return it.
   *
   * C++ `map` and `unordered_map` return a node handle, which is empty when
   * the key is absent, and C++ `flat_map` has no `extract(key)`; TSTL
   * returns the erased {@link Entry} and throws instead. Takes the time and
   * invalidates the iterators of `erase(key)`.
   *
   * The exception message holds an absent `key` as a string, so an absent
   * key without a string form, such as a symbol or an object made by
   * `Object.create(null)`, throws a native `TypeError` instead.
   *
   * @param key Key to search for.
   * @returns The erased entry.
   * @throws {@link OutOfRange} when no key is equivalent to `key`.
   */
  public extract(key: Key): Entry<Key, T>;

  /**
   * Erase the entry at `pos`, and return its iterator.
   *
   * C++ `map` and `unordered_map` return a node handle, and C++ `flat_map`
   * has no `extract(pos)`; TSTL returns the iterator. In a tree or hash
   * map, it is then an erased iterator that still reads the entry. In a flat
   * map, it keeps its index and then refers to the entry that followed, or
   * the end. Extracting `end()` erases nothing, where C++ leaves it
   * undefined, and a flat map's iterator past the end erases nothing and comes
   * back as is. Takes the time and invalidates the iterators of `erase(pos)`.
   *
   * An iterator of a map with another iterator class, such as a `FlatMap`
   * iterator given to a `TreeMap`, is taken as a key: the call does what
   * `extract(key)` does and returns the erased {@link Entry}, not an
   * iterator. Under {@link less}, such an iterator compares equivalent to keys
   * unrelated to it, every number key among them, so a tree or flat map can
   * then extract one of those entries.
   *
   * @param pos Iterator to the entry, or a bucket iterator of a hash map.
   * @returns The erased entry's own iterator, or `end()` when `pos` points to
   * the end.
   * @throws {@link InvalidArgument} when `pos` belongs to another map with the
   * same iterator class, or was already erased from a tree or hash map.
   * @throws {@link OutOfRange} when a flat map gets an iterator before
   * `begin()`, or when `pos` is taken as a key and no key is equivalent to
   * it.
   */
  public extract(pos: Iterator): Iterator;

  public extract(param: Key | Iterator): Entry<Key, T> | Iterator {
    if (_Is_iterator_type(this.end(), param))
      return this._Extract_by_iterator(BucketIterator.base(param));
    else return this._Extract_by_key(param);
  }

  /**
   * Erase the entry whose key is equivalent to `key`, and return it.
   *
   * The exception message holds an absent `key` as a string, so an absent
   * key without a string form, such as a symbol or an object made by
   * `Object.create(null)`, throws a native `TypeError` instead.
   *
   * @param key Key to search for.
   * @returns The erased entry.
   * @throws {@link OutOfRange} when no key is equivalent to `key`.
   */
  private _Extract_by_key(key: Key): Entry<Key, T> {
    const it: Iterator = this.find(key);
    if (it.equals(this.end()))
      throw ErrorGenerator.key_nout_found(this, "extract", key);

    const ret: Entry<Key, T> = it.value;
    this._Erase_by_range(it);

    return ret;
  }

  /**
   * Erase the entry at `it`, and return `it`.
   *
   * @param it Iterator to the entry; not a bucket iterator.
   * @returns `it`, or `end()` when `it` is `end()`.
   * @throws {@link InvalidArgument} when `it` belongs to another map, or was
   * already erased from a tree or hash map.
   * @throws {@link OutOfRange} when a flat map gets an iterator before
   * `begin()`.
   */
  private _Extract_by_iterator(it: Iterator): Iterator {
    if (it.equals(this.end())) return this.end();

    this._Erase_by_range(it);
    return it;
  }

  /**
   * Erase the entry whose key is equivalent to `key`.
   *
   * @param key Key to search for.
   * @returns 1 when an entry was erased, otherwise 0.
   */
  protected _Erase_by_key(key: Key): number {
    const it: Iterator = this.find(key);
    if (it.equals(this.end())) return 0;

    this._Erase_by_range(it);
    return 1;
  }

  /* ---------------------------------------------------------
        UTILITY
    --------------------------------------------------------- */
  /**
   * Transfer the entries of `source` whose keys this map lacks.
   *
   * Entries whose key this map already has stay in `source`, so merging this
   * map into itself changes nothing. This map inserts each entry anew and
   * erases it from `source`, so iterators to the transferred entries become
   * invalid. C++ `map` and `unordered_map` relink the nodes instead, so those
   * iterators refer into this map; C++ `flat_map` has no `merge()`. Costs one
   * lookup per entry of `source`, plus one insertion and one erasure per
   * transferred entry.
   *
   * @param source Map whose entries are transferred.
   */
  public merge(source: Source): void {
    for (let it: Iterator = source.begin(); !it.equals(source.end()); )
      if (!this.has(it.first)) {
        this.insert(it.value);
        it = source.erase(it);
      } else it = it.next();
  }
}

/**
 * Type utilities for UniqueMap.
 */
export namespace UniqueMap {
  /**
   * Iterator over the entries of a `UniqueMap`.
   *
   * @author Jeongho Nam <http://samchon.org>
   */
  export type Iterator<
    Key,
    T,
    SourceT extends UniqueMap<Key, T, SourceT, IteratorT, ReverseT>,
    IteratorT extends Iterator<Key, T, SourceT, IteratorT, ReverseT>,
    ReverseT extends ReverseIterator<Key, T, SourceT, IteratorT, ReverseT>,
  > = MapContainer.Iterator<Key, T, true, SourceT, IteratorT, ReverseT>;

  /**
   * Reverse iterator over the entries of a `UniqueMap`.
   *
   * @author Jeongho Nam <http://samchon.org>
   */
  export type ReverseIterator<
    Key,
    T,
    SourceT extends UniqueMap<Key, T, SourceT, IteratorT, ReverseT>,
    IteratorT extends Iterator<Key, T, SourceT, IteratorT, ReverseT>,
    ReverseT extends ReverseIterator<Key, T, SourceT, IteratorT, ReverseT>,
  > = MapContainer.ReverseIterator<Key, T, true, SourceT, IteratorT, ReverseT>;
}
