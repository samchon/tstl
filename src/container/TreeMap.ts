//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { MapElementList } from "../internal/container/associative/MapElementList";
import { UniqueTreeMap } from "../internal/container/associative/UniqueTreeMap";
import { _Associative_arguments } from "../internal/container/associative/_Associative_arguments";
import { _Construct_tree } from "../internal/container/associative/_Construct_tree";
import { Comparator } from "../internal/functional/Comparator";
import { UniqueMapTree } from "../internal/tree/UniqueMapTree";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { IPair } from "../utility/IPair";

/**
 * Ordered map with unique keys, the counterpart of C++ `std::map`.
 *
 * Entries are kept in a linked list in key order and indexed by a red-black
 * tree. Lookup, insertion and erasure of one entry take `O(log N)` time.
 * Unlike C++, this includes insertion at a correct hint and erasure by
 * iterator, which C++ does in amortized constant time. Insertion invalidates
 * no iterator; erasure invalidates only iterators to the erased entries.
 *
 * @template T Type of the mapped values.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class TreeMap<Key, T> extends UniqueTreeMap<
  Key,
  T,
  TreeMap<Key, T>,
  TreeMap.Iterator<Key, T>,
  TreeMap.ReverseIterator<Key, T>
> {
  /**
   * The element storage, as the constructor's factory creates it.
   *
   * @internal
   */
  protected declare data_: MapElementList<Key, T, true, TreeMap<Key, T>>;
  /**
   * Red-black tree that indexes the entries by key.
   */
  private tree_!: UniqueMapTree<Key, T, TreeMap<Key, T>>;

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
   * earlier. Takes `O(N log N)` time, also for sorted entries, which C++
   * inserts in linear time.
   *
   * Passes the entries to `push` as call arguments, so it throws a native
   * `RangeError` when they outnumber the engine's limit on call arguments.
   *
   * @param items Entries to insert.
   * @param comp Strict weak ordering: returns `true` when the first argument
   * precedes the second. Defaults to {@link less}.
   */
  public constructor(items: IPair<Key, T>[], comp?: Comparator<Key>);

  /**
   * Create a copy of `obj`.
   *
   * The copy takes the ordering of `obj`. Takes `O(N log N)` time, where C++
   * takes linear time.
   *
   * @param obj Map to copy.
   */
  public constructor(obj: TreeMap<Key, T>);

  /**
   * Create a map of the entries in `[first, last)`.
   *
   * Inserts the entries in order, skipping an entry whose key appeared
   * earlier. Takes `O(N log N)` time, also for a sorted range, which C++
   * inserts in linear time.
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
      TreeMap<Key, T>,
      [comp?: Comparator<Key>]
    >
  ) {
    super((thisArg) => new MapElementList(thisArg));

    const container: TreeMap<Key, T> = this;
    _Construct_tree(container, TreeMap, args, (comp) => {
      this.tree_ = new UniqueMapTree(container, comp);
    });
  }

  /**
   * Erase every entry.
   */
  public clear(): void {
    super.clear();

    this.tree_.clear();
  }

  /**
   * Exchange the entries and orderings of this map and `obj`.
   *
   * Iterators stay valid and then belong to the other map.
   *
   * @param obj Map to exchange with.
   */
  public swap(obj: TreeMap<Key, T>): void {
    // SWAP CONTENTS
    [this.data_, obj.data_] = [obj.data_, this.data_];
    MapElementList._Swap_associative(this.data_, obj.data_);

    // SWAP RB-TREE
    UniqueMapTree._Swap_source(this.tree_, obj.tree_);
    [this.tree_, obj.tree_] = [obj.tree_, this.tree_];
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get the strict weak ordering of the keys.
   */
  public key_comp(): Comparator<Key> {
    return this.tree_.key_comp();
  }

  /**
   * Find the first entry whose key does not precede `key`.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns Iterator to the entry, or `end()` when every key precedes `key`.
   */
  public lower_bound(key: Key): TreeMap.Iterator<Key, T> {
    return this.tree_.lower_bound(key);
  }

  /**
   * Find the first entry whose key follows `key`.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns Iterator to the entry, or `end()` when no key follows `key`.
   */
  public upper_bound(key: Key): TreeMap.Iterator<Key, T> {
    return this.tree_.upper_bound(key);
  }

  /* ---------------------------------------------------------
        POST-PROCESS
    --------------------------------------------------------- */
  /**
   * Add the entries in `[first, last)` to the tree.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  protected _Handle_insert(
    first: TreeMap.Iterator<Key, T>,
    last: TreeMap.Iterator<Key, T>,
  ): void {
    for (; !first.equals(last); first = first.next()) this.tree_.insert(first);
  }

  /**
   * Remove the entries in `[first, last)` from the tree.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  protected _Handle_erase(
    first: TreeMap.Iterator<Key, T>,
    last: TreeMap.Iterator<Key, T>,
  ): void {
    for (; !first.equals(last); first = first.next()) this.tree_.erase(first);
  }
}

/**
 * Iterator types for TreeMap.
 */
export namespace TreeMap {
  // HEAD
  /**
   * Iterator over the entries of a `TreeMap`.
   */
  export type Iterator<Key, T> = MapElementList.Iterator<
    Key,
    T,
    true,
    TreeMap<Key, T>
  >;

  /**
   * Reverse iterator over the entries of a `TreeMap`.
   */
  export type ReverseIterator<Key, T> = MapElementList.ReverseIterator<
    Key,
    T,
    true,
    TreeMap<Key, T>
  >;

  // BODY
  /**
   * Class of the iterators of a `TreeMap`.
   */
  export const Iterator: typeof MapElementList.Iterator =
    MapElementList.Iterator;
  /**
   * Class of the reverse iterators of a `TreeMap`.
   */
  export const ReverseIterator: typeof MapElementList.ReverseIterator =
    MapElementList.ReverseIterator;
}
