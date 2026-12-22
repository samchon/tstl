//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { UniqueMap } from "../../../base/container/UniqueMap";
import { IForwardIterator } from "../../../iterator/IForwardIterator";
import { Entry } from "../../../utility/Entry";
import { IPair } from "../../../utility/IPair";
import { Pair } from "../../../utility/Pair";
import { Comparator } from "../../functional/Comparator";
import { ITreeContainer } from "./ITreeContainer";
import { _Place_unique } from "./_Place_unique";

/**
 * Base class of the ordered maps with unique keys.
 *
 * @template T Type of the mapped values.
 * @template Source Type of the derived map.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export abstract class UniqueTreeMap<
    Key,
    T,
    Source extends UniqueTreeMap<Key, T, Source, IteratorT, ReverseT>,
    IteratorT extends UniqueMap.Iterator<Key, T, Source, IteratorT, ReverseT>,
    ReverseT extends UniqueMap.ReverseIterator<
      Key,
      T,
      Source,
      IteratorT,
      ReverseT
    >,
  >
  extends UniqueMap<Key, T, Source, IteratorT, ReverseT>
  implements
    ITreeContainer<
      Key,
      Entry<Key, T>,
      Source,
      IteratorT,
      ReverseT,
      IPair<Key, T>
    >
{
  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Find the entry whose key is equivalent to `key`.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns Iterator to the entry, or `end()` when no key is equivalent.
   */
  public find(key: Key): IteratorT {
    const it: IteratorT = this.lower_bound(key);
    return it.equals(this.end()) || this.key_comp()(key, it.first)
      ? this.end()
      : it;
  }

  /**
   * Find the first entry whose key does not precede `key`.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns Iterator to the entry, or `end()` when every key precedes `key`.
   */
  public abstract lower_bound(key: Key): IteratorT;

  /**
   * Find the first entry whose key follows `key`.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns Iterator to the entry, or `end()` when no key follows `key`.
   */
  public abstract upper_bound(key: Key): IteratorT;

  /**
   * Find the range of entries whose key is equivalent to `key`.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns {@link Pair} of `lower_bound(key)` and the position after the
   * matching entry; both are `lower_bound(key)` when no key is equivalent.
   */
  public equal_range(key: Key): Pair<IteratorT, IteratorT> {
    const it: IteratorT = this.lower_bound(key);
    return new Pair(
      it,
      it.equals(this.end()) || this.key_comp()(key, it.first) ? it : it.next(),
    );
  }

  /**
   * Get the strict weak ordering of the keys.
   */
  public abstract key_comp(): Comparator<Key>;

  /**
   * Get the ordering of entries by their keys.
   *
   * @returns Function returning `true` when the key of the first entry
   * precedes the key of the second under `key_comp()`.
   */
  public value_comp(): Comparator<IPair<Key, T>> {
    const comp: Comparator<Key> = this.key_comp();
    return (x, y) => comp(x.first, y.first);
  }

  /**
   * Test whether neither key precedes the other under `key_comp()`.
   *
   * @param x First key.
   * @param y Second key.
   */
  protected _Key_eq(x: Key, y: Key): boolean {
    return !this.key_comp()(x, y) && !this.key_comp()(y, x);
  }

  /* ---------------------------------------------------------
        INSERT
    --------------------------------------------------------- */
  /**
   * Insert an entry made of `key` and `val` unless the key is present.
   *
   * Takes `O(log N)` time in a `TreeMap` and linear time in a `FlatMap`.
   * Insertion invalidates no iterator of a `TreeMap`. In a `FlatMap`, each
   * iterator at or after the insertion position keeps its index, so it refers
   * to another entry or lies at or past the end.
   *
   * @param key Key of the new entry.
   * @param val Mapped value of the new entry.
   * @returns {@link Pair} of the iterator to the entry with an equivalent key
   * and `true` when the entry was inserted, or `false` when one existed.
   */
  public emplace(key: Key, val: T): Pair<IteratorT, boolean> {
    return this._Emplace_unless_present(key, val);
  }

  /**
   * Insert an entry made of `key` and `val`, suggesting `hint` as its place.
   *
   * `hint` must be an iterator of this map in `[begin(), end()]` that was not
   * erased; otherwise the call can also throw {@link OutOfRange} in a `TreeMap`
   * and a native `TypeError` in a `FlatMap`. When `key` sorts strictly between
   * the predecessor of `hint` and `hint`, the entry goes before `hint`;
   * otherwise it is inserted as `emplace()` does, which inserts nothing when an
   * equivalent key is present. In a `TreeMap`, takes amortized constant time
   * when the entry goes before `hint`, and `O(log N)` time otherwise. Takes
   * linear time in a `FlatMap`. Insertion invalidates no iterator of a
   * `TreeMap`. In a `FlatMap`, each iterator at or after the insertion position
   * keeps its index, so it refers to another entry or lies at or past the end.
   *
   * @param hint Position the new entry is suggested to precede.
   * @param key Key of the new entry.
   * @param val Mapped value of the new entry.
   * @returns Iterator to the new entry, or to the entry with an equivalent
   * key.
   * @throws {@link InvalidArgument} when `key` sorts strictly between the
   * predecessor of `hint` and `hint`, and `hint` belongs to another map or
   * was erased from a `TreeMap`.
   */
  public emplace_hint(hint: IteratorT, key: Key, val: T): IteratorT {
    return this._Emplace_unless_present(key, val, hint).first;
  }

  /**
   * Insert an entry made of `key` and `val` unless the key is present.
   *
   * @param key Key of the new entry.
   * @param val Mapped value of the new entry.
   * @param hint Position to try before searching.
   * @returns {@link Pair} of the iterator to the entry with the key and whether
   * the insertion took place.
   */
  private _Emplace_unless_present(
    key: Key,
    val: T,
    hint?: IteratorT,
  ): Pair<IteratorT, boolean> {
    const place: Pair<IteratorT, boolean> = _Place_unique<Key, IteratorT>(
      this,
      (it) => it.first,
      key,
      hint,
    );
    if (!place.second) return place;

    const it: IteratorT = this.data_.insert(place.first, new Entry(key, val));
    this._Handle_insert(it, it.next());
    return new Pair(it, true);
  }

  /**
   * Insert the entries in `[first, last)` one at a time, as `emplace()` does.
   *
   * Compares each key with the last one before it searches, so that an
   * ascending range past the last key takes one comparison per entry.
   *
   * @param first Start of the range.
   * @param last End of the range.
   *
   * @internal
   */
  protected _Insert_by_range<
    InputIterator extends Readonly<
      IForwardIterator<IPair<Key, T>, InputIterator>
    >,
  >(first: InputIterator, last: InputIterator): void {
    for (; !first.equals(last); first = first.next())
      this.emplace_hint(this.end(), first.value.first, first.value.second);
  }
}
