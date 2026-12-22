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
import { _Place_unique } from "../internal/container/associative/_Place_unique";
import { Comparator } from "../internal/functional/Comparator";
import { KeyTree } from "../internal/tree/KeyTree";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { IPair } from "../utility/IPair";
import { Pair } from "../utility/Pair";

/**
 * Ordered map with unique keys, the counterpart of C++ `std::map`.
 *
 * Entries are kept in a linked list in key order and indexed by a red-black
 * tree. Lookup, insertion and erasure by key take `O(log N)` time.
 * Insertion at a correct hint and erasure by iterator take amortized constant
 * time. Insertion invalidates no iterator; erasure
 * invalidates only iterators to the erased entries.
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
  private tree_!: KeyTree<Key, TreeMap.Iterator<Key, T>>;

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
   * earlier. Takes `O(N log N)` time, or linear time for sorted entries.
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
  public constructor(obj: TreeMap<Key, T>);

  /**
   * Create a map of the entries in `[first, last)`.
   *
   * Inserts the entries in order, skipping an entry whose key appeared
   * earlier. Takes `O(N log N)` time, or linear time for a sorted range.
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
      this.tree_ = new KeyTree(comp, (it) => it.first);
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
    [this.tree_, obj.tree_] = [obj.tree_, this.tree_];
  }

  /**
   * Relink the nodes of `source` whose keys are absent into this map.
   *
   * @param source Map whose entries are transferred.
   *
   * @internal
   */
  public merge(source: TreeMap<Key, T>): void {
    // A SORTED SOURCE GOES ON AFTER THE LAST PLACE
    let hint: TreeMap.Iterator<Key, T> = this.end();
    let it: TreeMap.Iterator<Key, T> = source.begin();
    while (!it.equals(source.end())) {
      const node: TreeMap.Iterator<Key, T> = it;
      it = it.next();

      const place: Pair<TreeMap.Iterator<Key, T>, boolean> = _Place_unique<
        Key,
        TreeMap.Iterator<Key, T>
      >(this, (elem) => elem.first, node.first, hint);
      if (place.second) {
        source.erase(node);
        this.data_._Adopt(place.first, node);
        this._Handle_insert(node, node.next());
        hint = node.next();
      } else hint = place.first.next();
    }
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
    return this.tree_.lower_bound(key) ?? this.end();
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
    return this.tree_.upper_bound(key) ?? this.end();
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
    for (; !first.equals(last); first = first.next())
      this.tree_.insert(first, first.prev(), first.next());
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
    // THE STORAGE HAS UNLINKED THE RANGE, SO ONE ELEMENT PRECEDES ALL OF IT
    const prev: TreeMap.Iterator<Key, T> = first.prev();
    for (; !first.equals(last); first = first.next())
      this.tree_.erase(first, prev);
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
