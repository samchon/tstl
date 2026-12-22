//================================================================

/**
 * @packageDocumentation
 * @module std.experimental
 */
//================================================================
import { lower_bound } from "../../algorithm/lower_bound";
import { upper_bound } from "../../algorithm/upper_bound";
import { MapElementVector } from "../../internal/container/associative/MapElementVector";
import { MultiTreeMap } from "../../internal/container/associative/MultiTreeMap";
import { _Associative_arguments } from "../../internal/container/associative/_Associative_arguments";
import { _Construct_tree } from "../../internal/container/associative/_Construct_tree";
import { _Insert_sorted } from "../../internal/container/associative/_Insert_sorted";
import { Comparator } from "../../internal/functional/Comparator";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { Entry } from "../../utility/Entry";
import { IPair } from "../../utility/IPair";

/**
 * Ordered multimap in a sorted array, like C++23 `std::flat_multimap`.
 *
 * Unlike `std::flat_multimap`, which keeps keys and mapped values in two
 * containers, it stores the entries in one array; entries with equivalent keys
 * stay in insertion order. Lookup takes `O(log N)` time; insertion and erasure
 * of one entry take linear time. An iterator holds an index, so after an
 * insertion or erasure, each iterator at or after the changed position refers
 * to another entry or lies at or past the end.
 *
 * @template T Type of the mapped values.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class FlatMultiMap<Key, T> extends MultiTreeMap<
  Key,
  T,
  FlatMultiMap<Key, T>,
  FlatMultiMap.Iterator<Key, T>,
  FlatMultiMap.ReverseIterator<Key, T>
> {
  /**
   * The element storage, as the constructor's factory creates it.
   *
   * @internal
   */
  protected declare data_: MapElementVector<
    Key,
    T,
    false,
    FlatMultiMap<Key, T>
  >;
  /**
   * Strict weak ordering of the keys.
   */
  private key_comp_!: Comparator<Key>;

  /* ---------------------------------------------------------
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty multimap.
   *
   * @param comp Strict weak ordering: returns `true` when the first argument
   * precedes the second. Defaults to {@link less}.
   */
  public constructor(comp?: Comparator<Key>);

  /**
   * Create a multimap of the entries in `items`.
   *
   * Takes `O(N log N)` time, or linear time when the entries are sorted.
   *
   * Passes the entries to `push` as call arguments, or to `assign` as a range
   * when they number more than 32,768.
   *
   * @param items Entries to insert, in order.
   * @param comp Strict weak ordering: returns `true` when the first argument
   * precedes the second. Defaults to {@link less}.
   */
  public constructor(items: IPair<Key, T>[], comp?: Comparator<Key>);

  /**
   * Create a copy of `obj`.
   *
   * The copy takes the ordering of `obj`. Takes linear time.
   *
   * @param obj Multimap to copy.
   */
  public constructor(obj: FlatMultiMap<Key, T>);

  /**
   * Create a multimap of the entries in `[first, last)`.
   *
   * Takes `O(N log N)` time, or linear time when the entries are sorted.
   *
   * @param first Start of the range.
   * @param last End of the range.
   * @param comp Strict weak ordering: returns `true` when the first argument
   * precedes the second. Defaults to {@link less}.
   */
  public constructor(
    first: Readonly<IForwardIterator<IPair<Key, T>>>,
    last: Readonly<IForwardIterator<IPair<Key, T>>>,
    comp?: Comparator<Key>,
  );

  public constructor(
    ...args: _Associative_arguments<
      IPair<Key, T>,
      FlatMultiMap<Key, T>,
      [comp?: Comparator<Key>]
    >
  ) {
    super((thisArg) => new MapElementVector(thisArg));

    _Construct_tree(this, FlatMultiMap, args, (comp) => {
      this.key_comp_ = comp;
    });
  }

  /**
   * Exchange the entries and orderings of this multimap and `obj`.
   *
   * Iterators stay valid and then belong to the other multimap.
   *
   * @param obj Multimap to exchange with.
   */
  public swap(obj: FlatMultiMap<Key, T>): void {
    // SWAP CONTENTS
    [this.data_, obj.data_] = [obj.data_, this.data_];
    MapElementVector._Swap_associative(this.data_, obj.data_);

    // SWAP COMPARATORS
    [this.key_comp_, obj.key_comp_] = [obj.key_comp_, this.key_comp_];
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get an iterator to the entry at `index`.
   *
   * Not in C++23 `std::flat_multimap`, where `begin() + index` does the same.
   * The index is not checked.
   *
   * @param index Position in `[0, size()]`; `size()` gives `end()`.
   */
  public nth(index: number): FlatMultiMap.Iterator<Key, T> {
    return this.data_.nth(index);
  }

  /**
   * Get the strict weak ordering of the keys.
   */
  public key_comp(): Comparator<Key> {
    return this.key_comp_;
  }

  /**
   * Find the first entry whose key does not precede `key`.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns Iterator to the entry, or `end()` when every key precedes `key`.
   */
  public lower_bound(key: Key): FlatMultiMap.Iterator<Key, T> {
    return lower_bound(
      this.begin(),
      this.end(),
      this._Capsule_key(key),
      this.value_comp(),
    );
  }

  /**
   * Find the first entry whose key follows `key`.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns Iterator to the entry, or `end()` when no key follows `key`.
   */
  public upper_bound(key: Key): FlatMultiMap.Iterator<Key, T> {
    return upper_bound(
      this.begin(),
      this.end(),
      this._Capsule_key(key),
      this.value_comp(),
    );
  }

  /**
   * Wrap `key` in an entry that `value_comp()` can compare.
   *
   * @param key Key to wrap.
   * @returns Object whose `first` is `key`, without a mapped value.
   */
  private _Capsule_key(key: Key): Entry<Key, T> {
    // LOWER_BOUND() TAKES AN ENTRY, BUT VALUE_COMP() READS ONLY ITS KEY
    return { first: key } as Entry<Key, T>;
  }

  /* ---------------------------------------------------------
        INSERT
    --------------------------------------------------------- */
  /**
   * Insert the entries of `[first, last)`, moving each stored one at most once.
   *
   * Each goes after the entries with an equivalent key in the multimap and
   * before it in the range. A throw from the range or the comparator leaves the
   * multimap unchanged.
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
    const items: Array<Entry<Key, T>> = [];
    for (; !first.equals(last); first = first.next())
      items.push(new Entry(first.value.first, first.value.second));

    for (const [begin, end] of _Insert_sorted(
      this.data_.data(),
      items,
      false,
      this.value_comp(),
    ))
      this._Handle_insert(this.nth(begin), this.nth(end));
  }

  /* ---------------------------------------------------------
        POST-PROCESS
    --------------------------------------------------------- */
  /**
   * Do nothing, as the sorted array is the only index.
   */
  // THE RELEASED DECLARATIONS TYPE THE UNUSED PARAMETERS AS {}
  // lint-disable-next-line no-empty-pattern
  protected _Handle_insert({}: {}, {}: {}): void {}

  /**
   * Do nothing, as the sorted array is the only index.
   */
  // THE RELEASED DECLARATIONS TYPE THE UNUSED PARAMETERS AS {}
  // lint-disable-next-line no-empty-pattern
  protected _Handle_erase({}: {}, {}: {}): void {}
}

/**
 * Iterator types for FlatMultiMap.
 */
export namespace FlatMultiMap {
  // HEAD
  /**
   * Iterator over the entries of a `FlatMultiMap`.
   */
  export type Iterator<Key, T> = MapElementVector.Iterator<
    Key,
    T,
    false,
    FlatMultiMap<Key, T>
  >;
  /**
   * Reverse iterator over the entries of a `FlatMultiMap`.
   */
  export type ReverseIterator<Key, T> = MapElementVector.ReverseIterator<
    Key,
    T,
    false,
    FlatMultiMap<Key, T>
  >;

  // BODY
  /**
   * Class of the iterators of a `FlatMultiMap`.
   */
  export const Iterator: typeof MapElementVector.Iterator =
    MapElementVector.Iterator;
  /**
   * Class of the reverse iterators of a `FlatMultiMap`.
   */
  export const ReverseIterator: typeof MapElementVector.ReverseIterator =
    MapElementVector.ReverseIterator;

  /**
   * Module name that error messages put before the class name.
   */
  export const __MODULE = "experimental";
}
