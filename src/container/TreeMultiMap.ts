//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { MapElementList } from "../internal/container/associative/MapElementList";
import { MultiTreeMap } from "../internal/container/associative/MultiTreeMap";
import { _Associative_arguments } from "../internal/container/associative/_Associative_arguments";
import { _Construct_tree } from "../internal/container/associative/_Construct_tree";
import { _Place_multi } from "../internal/container/associative/_Place_multi";
import { Comparator } from "../internal/functional/Comparator";
import { KeyTree } from "../internal/tree/KeyTree";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { IPair } from "../utility/IPair";

/**
 * Ordered multimap, the counterpart of C++ `std::multimap`.
 *
 * Entries are kept in a linked list in key order and indexed by a red-black
 * tree; entries with equivalent keys stay in insertion order, unless a hint
 * places one before another. Lookup, insertion and erasure by key take
 * `O(log N)` time. Insertion at a correct hint and erasure by iterator take
 * amortized constant time. Insertion invalidates no iterator; erasure
 * invalidates only iterators to the erased entries.
 *
 * @template T Type of the mapped values.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class TreeMultiMap<Key, T> extends MultiTreeMap<
  Key,
  T,
  TreeMultiMap<Key, T>,
  TreeMultiMap.Iterator<Key, T>,
  TreeMultiMap.ReverseIterator<Key, T>
> {
  /**
   * The element storage, as the constructor's factory creates it.
   *
   * @internal
   */
  protected declare data_: MapElementList<Key, T, false, TreeMultiMap<Key, T>>;
  /**
   * Red-black tree that indexes the entries by key.
   */
  private tree_!: KeyTree<Key, TreeMultiMap.Iterator<Key, T>>;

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
   * Takes `O(N log N)` time, or linear time for sorted entries.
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
  public constructor(obj: TreeMultiMap<Key, T>);

  /**
   * Create a multimap of the entries in `[first, last)`.
   *
   * Takes `O(N log N)` time, or linear time for a sorted range.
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
      TreeMultiMap<Key, T>,
      [comp?: Comparator<Key>]
    >
  ) {
    super((thisArg) => new MapElementList(thisArg));

    const container: TreeMultiMap<Key, T> = this;
    _Construct_tree(container, TreeMultiMap, args, (comp) => {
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
   * Exchange the entries and orderings of this multimap and `obj`.
   *
   * Iterators stay valid and then belong to the other multimap.
   *
   * @param obj Multimap to exchange with.
   */
  public swap(obj: TreeMultiMap<Key, T>): void {
    // SWAP CONTENTS
    [this.data_, obj.data_] = [obj.data_, this.data_];
    MapElementList._Swap_associative(this.data_, obj.data_);

    // SWAP RB-TREE
    [this.tree_, obj.tree_] = [obj.tree_, this.tree_];
  }

  /**
   * Relink every node of `source` into this multimap.
   *
   * @param source Multimap whose entries are transferred.
   *
   * @internal
   */
  public merge(source: TreeMultiMap<Key, T>): void {
    // RELINKING ITS OWN NODES WOULD NEVER END ITS TRAVERSAL
    if (source === this) return;

    let it: TreeMultiMap.Iterator<Key, T> = source.begin();
    while (!it.equals(source.end())) {
      const node: TreeMultiMap.Iterator<Key, T> = it;
      it = it.next();

      const pos: TreeMultiMap.Iterator<Key, T> = _Place_multi<
        Key,
        TreeMultiMap.Iterator<Key, T>
      >(this, (elem) => elem.first, node.first, this.end());
      source.erase(node);
      this.data_._Adopt(pos, node);
      this._Handle_insert(node, node.next());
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
  public lower_bound(key: Key): TreeMultiMap.Iterator<Key, T> {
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
  public upper_bound(key: Key): TreeMultiMap.Iterator<Key, T> {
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
    first: TreeMultiMap.Iterator<Key, T>,
    last: TreeMultiMap.Iterator<Key, T>,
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
    first: TreeMultiMap.Iterator<Key, T>,
    last: TreeMultiMap.Iterator<Key, T>,
  ): void {
    // THE STORAGE HAS UNLINKED THE RANGE, SO ONE ELEMENT PRECEDES ALL OF IT
    const prev: TreeMultiMap.Iterator<Key, T> = first.prev();
    for (; !first.equals(last); first = first.next())
      this.tree_.erase(first, prev);
  }
}

/**
 * Iterator types for TreeMultiMap.
 */
export namespace TreeMultiMap {
  // HEAD
  /**
   * Iterator over the entries of a `TreeMultiMap`.
   */
  export type Iterator<Key, T> = MapElementList.Iterator<
    Key,
    T,
    false,
    TreeMultiMap<Key, T>
  >;

  /**
   * Reverse iterator over the entries of a `TreeMultiMap`.
   */
  export type ReverseIterator<Key, T> = MapElementList.ReverseIterator<
    Key,
    T,
    false,
    TreeMultiMap<Key, T>
  >;

  // BODY
  /**
   * Class of the iterators of a `TreeMultiMap`.
   */
  export const Iterator: typeof MapElementList.Iterator =
    MapElementList.Iterator;
  /**
   * Class of the reverse iterators of a `TreeMultiMap`.
   */
  export const ReverseIterator: typeof MapElementList.ReverseIterator =
    MapElementList.ReverseIterator;
}
