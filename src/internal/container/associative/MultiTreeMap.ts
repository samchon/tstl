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
import { _Place_multi } from "./_Place_multi";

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
    return it.equals(this.end()) || this.key_comp()(key, it.first)
      ? this.end()
      : it;
  }

  /**
   * Count the entries whose key is equivalent to `key`.
   *
   * Takes `O(log N + K)` time for `K` such entries.
   *
   * @param key Key to search for.
   */
  public count(key: Key): number {
    const { first, second }: Pair<IteratorT, IteratorT> = this.equal_range(key);
    let ret: number = 0;
    for (let it: IteratorT = first; !it.equals(second); it = it.next()) ++ret;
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
    return this._Emplace_before(this.upper_bound(key), key, val);
  }

  /**
   * Insert an entry made of `key` and `val`, suggesting `hint` as its place.
   *
   * `hint` must be an iterator of this multimap in `[begin(), end()]` that was
   * not erased; otherwise the call can also throw {@link OutOfRange} in a
   * `TreeMultiMap` and a native `TypeError` in a `FlatMultiMap`. The entry
   * goes as close before `hint` as the order allows, which can be before or
   * among the entries with an equivalent key. In a `TreeMultiMap`, takes
   * amortized constant time when the entry goes before `hint`, and `O(log N)`
   * time otherwise. Takes linear time in a `FlatMultiMap`. Insertion
   * invalidates no iterator of a `TreeMultiMap`. In a `FlatMultiMap`, each
   * iterator at or after the insertion position keeps its index, so it refers
   * to another entry or lies at or past the end.
   *
   * @param hint Position the new entry is suggested to precede.
   * @param key Key of the new entry.
   * @param val Mapped value of the new entry.
   * @returns Iterator to the new entry.
   * @throws {@link InvalidArgument} when the entry is to go just before a
   * `hint` that belongs to another multimap or was erased from a
   * `TreeMultiMap`.
   */
  public emplace_hint(hint: IteratorT, key: Key, val: T): IteratorT {
    return this._Emplace_before(
      _Place_multi<Key, IteratorT>(this, (it) => it.first, key, hint),
      key,
      val,
    );
  }

  /**
   * Insert an entry before `pos`, which must keep the order.
   *
   * @param pos Position to insert before.
   * @param key Key of the new entry.
   * @param val Mapped value of the new entry.
   * @returns Iterator to the new entry.
   */
  private _Emplace_before(pos: IteratorT, key: Key, val: T): IteratorT {
    const it: IteratorT = this.data_.insert(pos, new Entry(key, val));
    this._Handle_insert(it, it.next());
    return it;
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
    for (; !first.equals(last); first = first.next())
      this.emplace_hint(this.end(), first.value.first, first.value.second);
  }

  /* ---------------------------------------------------------
        ERASE
    --------------------------------------------------------- */
  /**
   * Erase the entries whose key is equivalent to `key`.
   *
   * @param key Key to search for.
   * @returns The number of erased entries.
   */
  protected _Erase_by_key(key: Key): number {
    const size: number = this.size();
    const { first, second }: Pair<IteratorT, IteratorT> = this.equal_range(key);
    this._Erase_by_range(first, second);
    return size - this.size();
  }
}
