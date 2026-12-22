//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { MultiMap } from "../../../base/container/MultiMap";
import { IForwardIterator } from "../../../iterator/IForwardIterator";
import { Entry } from "../../../utility/Entry";
import { IPair } from "../../../utility/IPair";
import { Pair } from "../../../utility/Pair";
import { Comparator } from "../../functional/Comparator";
import { ITreeContainer } from "./ITreeContainer";
import { _Emplacable } from "./_Emplacable";

/**
 * Base class of the ordered multimaps.
 *
 * @template T Type of the mapped values.
 * @template Source Type of the derived multimap.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export abstract class MultiTreeMap<
    Key,
    T,
    Source extends MultiTreeMap<Key, T, Source, IteratorT, ReverseT>,
    IteratorT extends MultiMap.Iterator<Key, T, Source, IteratorT, ReverseT>,
    ReverseT extends MultiMap.ReverseIterator<
      Key,
      T,
      Source,
      IteratorT,
      ReverseT
    >,
  >
  extends MultiMap<Key, T, Source, IteratorT, ReverseT>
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
   * Find the first entry whose key is equivalent to `key`.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns Iterator to the entry, or `end()` when no key is equivalent.
   */
  public find(key: Key): IteratorT {
    const it: IteratorT = this.lower_bound(key);
    if (!it.equals(this.end()) && this._Key_eq(key, it.first)) return it;
    else return this.end();
  }

  /**
   * Count the entries whose key is equivalent to `key`.
   *
   * Takes `O(log N + K)` time for `K` such entries.
   *
   * @param key Key to search for.
   */
  public count(key: Key): number {
    let it: IteratorT = this.find(key);
    let ret: number = 0;

    for (
      ;
      !it.equals(this.end()) && this._Key_eq(it.first, key);
      it = it.next()
    )
      ++ret;

    return ret;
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
   * @returns {@link Pair} of `lower_bound(key)` and `upper_bound(key)`; they
   * are equal when no key is equivalent.
   */
  public equal_range(key: Key): Pair<IteratorT, IteratorT> {
    return new Pair(this.lower_bound(key), this.upper_bound(key));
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
    return (x, y) => this.key_comp()(x.first, y.first);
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
   * Insert an entry made of `key` and `val`.
   *
   * The entry goes after the entries with an equivalent key. Takes `O(log N)`
   * time in a `TreeMultiMap` and linear time in a `FlatMultiMap`. Insertion
   * invalidates no iterator of a `TreeMultiMap`. In a `FlatMultiMap`, each
   * iterator at or after the insertion position keeps its index, so it refers
   * to another entry or lies at or past the end.
   *
   * @param key Key of the new entry.
   * @param val Mapped value of the new entry.
   * @returns Iterator to the new entry.
   */
  public emplace(key: Key, val: T): IteratorT {
    // FIND POSITION TO INSERT
    let it: IteratorT = this.upper_bound(key);

    // ITERATOR TO RETURN
    it = this.data_.insert(it, new Entry(key, val));
    this._Handle_insert(it, it.next());

    return it;
  }

  /**
   * Insert an entry made of `key` and `val`, suggesting `hint` as its place.
   *
   * `hint` must be an iterator of this multimap in `[begin(), end()]` that was
   * not erased; otherwise the call can also throw {@link OutOfRange} in a
   * `TreeMultiMap` and a native `TypeError` in a `FlatMultiMap`. When `key`
   * sorts strictly between the predecessor of `hint` and `hint`, the entry goes
   * before `hint`; otherwise it is inserted as `emplace()` does, after all
   * entries with an equivalent key. C++ instead inserts as close before `hint`
   * as the order allows, which can put the entry before or among the entries
   * with an equivalent key. In a `TreeMultiMap`, takes amortized constant time
   * when the entry goes before `hint`, and `O(log N)` time otherwise. Takes
   * linear time in a `FlatMultiMap`. Insertion invalidates no iterator of a
   * `TreeMultiMap`. In a `FlatMultiMap`, each iterator at or after the
   * insertion position keeps its index, so it refers to another entry or lies
   * at or past the end.
   *
   * @param hint Position the new entry is suggested to precede.
   * @param key Key of the new entry.
   * @param val Mapped value of the new entry.
   * @returns Iterator to the new entry.
   * @throws {@link InvalidArgument} when `key` sorts strictly between the
   * predecessor of `hint` and `hint`, and `hint` belongs to another multimap
   * or was erased from a `TreeMultiMap`.
   */
  public emplace_hint(hint: IteratorT, key: Key, val: T): IteratorT {
    const elem: Entry<Key, T> = new Entry(key, val);
    const validate: boolean = _Emplacable(this, hint, elem);

    if (validate) {
      const it: IteratorT = this.data_.insert(hint, elem);
      this._Handle_insert(it, it.next());

      return it;
    } else return this.emplace(key, val);
  }

  /**
   * Insert the entries in `[first, last)` one at a time, as `emplace()` does.
   *
   * Compares each key with the last one before it searches, so that an
   * ascending range past the last key takes one comparison per entry.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  protected _Insert_by_range<
    InputIterator extends Readonly<
      IForwardIterator<IPair<Key, T>, InputIterator>
    >,
  >(first: InputIterator, last: InputIterator): void {
    for (let it: InputIterator = first; !it.equals(last); it = it.next()) {
      const { first: key, second: val } = it.value;
      const last_entry: boolean =
        this.empty() || !this.key_comp()(key, this.end().prev().first);
      const elem: IteratorT = this.data_.insert(
        last_entry ? this.end() : this.upper_bound(key),
        new Entry(key, val),
      );
      this._Handle_insert(elem, elem.next());
    }
  }
}
