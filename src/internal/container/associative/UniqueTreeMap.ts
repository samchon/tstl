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
import { _Emplacable } from "./_Emplacable";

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
    if (!it.equals(this.end()) && this._Key_eq(key, it.first)) return it;
    else return this.end();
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
      !it.equals(this.end()) && this._Key_eq(key, it.first) ? it.next() : it,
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
    // FIND POSITION TO INSERT
    let it: IteratorT = this.lower_bound(key);
    if (!it.equals(this.end()) && this._Key_eq(it.first, key))
      return new Pair(it, false);

    // ITERATOR TO RETURN
    it = this.data_.insert(it, new Entry(key, val));
    this._Handle_insert(it, it.next());

    return new Pair(it, true);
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
    const elem: Entry<Key, T> = new Entry(key, val);
    const validate: boolean = _Emplacable(this, hint, elem);

    if (validate) {
      const it: IteratorT = this.data_.insert(hint, elem);
      this._Handle_insert(it, it.next());

      return it;
    } else return this.emplace(key, val).first;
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
