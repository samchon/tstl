//================================================================

/**
 * @packageDocumentation
 * @module std.experimental
 */
//================================================================
import { MapElementVector } from "../../internal/container/associative/MapElementVector";
import { UniqueTreeMap } from "../../internal/container/associative/UniqueTreeMap";
import { _Associative_arguments } from "../../internal/container/associative/_Associative_arguments";
import { _Construct_tree } from "../../internal/container/associative/_Construct_tree";
import { _Insert_sorted } from "../../internal/container/associative/_Insert_sorted";
import { _Merge_sorted } from "../../internal/container/associative/_Merge_sorted";
import { _Partition_point } from "../../internal/container/associative/_Partition_point";
import { Comparator } from "../../internal/functional/Comparator";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { Entry } from "../../utility/Entry";
import { IPair } from "../../utility/IPair";

/**
 * Ordered map with unique keys in a sorted array, like C++23 `std::flat_map`.
 *
 * Unlike `std::flat_map`, which keeps keys and mapped values in two containers,
 * it stores the entries in one array. Lookup takes `O(log N)` time; insertion
 * and erasure of one entry take linear time. An iterator holds an index, so
 * after an insertion or erasure, each iterator at or after the changed position
 * refers to another entry or lies at or past the end.
 *
 * @template T Type of the mapped values.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class FlatMap<Key, T> extends UniqueTreeMap<
  Key,
  T,
  FlatMap<Key, T>,
  FlatMap.Iterator<Key, T>,
  FlatMap.ReverseIterator<Key, T>
> {
  /**
   * The element storage, as the constructor's factory creates it.
   *
   * @internal
   */
  protected declare data_: MapElementVector<Key, T, true, FlatMap<Key, T>>;
  /**
   * Strict weak ordering of the keys.
   */
  private key_comp_!: Comparator<Key>;

  /* ---------------------------------------------------------
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty map.
   *
   * @param comp Strict weak ordering: returns `true` when the first argument
   * precedes the second. Defaults to {@link less}.
   */
  public constructor(comp?: Comparator<Key>);

  /**
   * Create a map of the entries in `items`.
   *
   * Inserts the entries in order, skipping an entry whose key appeared
   * earlier. Takes `O(N log N)` time, or linear time when they are sorted.
   *
   * Passes the entries to `push` as call arguments, or to `assign` as a range
   * when they number more than 32,768.
   *
   * @param items Entries to insert.
   * @param comp Strict weak ordering: returns `true` when the first argument
   * precedes the second. Defaults to {@link less}.
   */
  public constructor(items: IPair<Key, T>[], comp?: Comparator<Key>);

  /**
   * Create a copy of `obj`.
   *
   * The copy takes the ordering of `obj`. Takes linear time.
   *
   * @param obj Map to copy.
   */
  public constructor(obj: FlatMap<Key, T>);

  /**
   * Create a map of the entries in `[first, last)`.
   *
   * Inserts the entries in order, skipping an entry whose key appeared
   * earlier. Takes `O(N log N)` time, or linear time when they are sorted.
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
      FlatMap<Key, T>,
      [comp?: Comparator<Key>]
    >
  ) {
    super((thisArg) => new MapElementVector(thisArg));

    _Construct_tree(this, FlatMap, args, (comp) => {
      this.key_comp_ = comp;
    });
  }

  /**
   * Exchange the entries and orderings of this map and `obj`.
   *
   * Iterators stay valid and then belong to the other map.
   *
   * @param obj Map to exchange with.
   */
  public swap(obj: FlatMap<Key, T>): void {
    // SWAP CONTENTS
    [this.data_, obj.data_] = [obj.data_, this.data_];
    MapElementVector._Swap_associative(this.data_, obj.data_);

    // SWAP COMPARATORS
    [this.key_comp_, obj.key_comp_] = [obj.key_comp_, this.key_comp_];
  }

  /**
   * Move the entries of `source` whose keys are absent into this map.
   *
   * @param source Map whose entries are transferred.
   *
   * @internal
   */
  public merge(source: FlatMap<Key, T>): void {
    const { inserted, erased } = _Merge_sorted(
      this.data_.data(),
      source.data_.data(),
      this.value_comp(),
    );
    for (const [first, last] of inserted)
      this._Handle_insert(this.nth(first), this.nth(last));

    // FROM THE BACK, WHERE NO EARLIER ERASURE SHIFTS THE INDICES
    for (const [first, last] of erased.reverse())
      source._Handle_erase(source.nth(first), source.nth(last));
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get an iterator to the entry at `index`.
   *
   * Not in C++23 `std::flat_map`, where `begin() + index` does the same. The
   * index is not checked.
   *
   * @param index Position in `[0, size()]`; `size()` gives `end()`.
   */
  public nth(index: number): FlatMap.Iterator<Key, T> {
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
  public lower_bound(key: Key): FlatMap.Iterator<Key, T> {
    const data: Array<Entry<Key, T>> = this.data_.data();
    const comp: Comparator<Key> = this.key_comp();
    return this.nth(
      _Partition_point(data, 0, data.length, (elem) => comp(elem.first, key)),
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
  public upper_bound(key: Key): FlatMap.Iterator<Key, T> {
    const data: Array<Entry<Key, T>> = this.data_.data();
    const comp: Comparator<Key> = this.key_comp();
    return this.nth(
      _Partition_point(data, 0, data.length, (elem) => !comp(key, elem.first)),
    );
  }

  /* ---------------------------------------------------------
        INSERT
    --------------------------------------------------------- */
  /**
   * Insert the entries of `[first, last)`, moving each stored one at most once.
   *
   * Drops an entry whose key has an equivalent in the map or before it in the
   * range. A throw from the range or the comparator leaves the map unchanged.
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
      true,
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
 * Iterator types for FlatMap.
 */
export namespace FlatMap {
  // HEAD
  /**
   * Iterator over the entries of a `FlatMap`.
   */
  export type Iterator<Key, T> = MapElementVector.Iterator<
    Key,
    T,
    true,
    FlatMap<Key, T>
  >;
  /**
   * Reverse iterator over the entries of a `FlatMap`.
   */
  export type ReverseIterator<Key, T> = MapElementVector.ReverseIterator<
    Key,
    T,
    true,
    FlatMap<Key, T>
  >;

  // BODY
  /**
   * Class of the iterators of a `FlatMap`.
   */
  export const Iterator: typeof MapElementVector.Iterator =
    MapElementVector.Iterator;
  /**
   * Class of the reverse iterators of a `FlatMap`.
   */
  export const ReverseIterator: typeof MapElementVector.ReverseIterator =
    MapElementVector.ReverseIterator;

  /**
   * Module name that error messages put before the class name.
   */
  export const __MODULE = "experimental";
}
