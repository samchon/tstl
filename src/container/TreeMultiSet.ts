//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { MultiTreeSet } from "../internal/container/associative/MultiTreeSet";
import { SetElementList } from "../internal/container/associative/SetElementList";
import { _Associative_arguments } from "../internal/container/associative/_Associative_arguments";
import { _Construct_tree } from "../internal/container/associative/_Construct_tree";
import { _Place_multi } from "../internal/container/associative/_Place_multi";
import { Comparator } from "../internal/functional/Comparator";
import { KeyTree } from "../internal/tree/KeyTree";
import { IForwardIterator } from "../iterator/IForwardIterator";

/**
 * Ordered multiset, the counterpart of C++ `std::multiset`.
 *
 * Elements are kept in a linked list in key order and indexed by a red-black
 * tree; elements with equivalent keys stay in insertion order, unless a hint
 * places one before another. Lookup, insertion and erasure by key take
 * `O(log N)` time. Insertion at a correct hint and erasure by iterator take
 * amortized constant time. Insertion invalidates no iterator; erasure
 * invalidates only iterators to the erased elements.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class TreeMultiSet<Key> extends MultiTreeSet<
  Key,
  TreeMultiSet<Key>,
  TreeMultiSet.Iterator<Key>,
  TreeMultiSet.ReverseIterator<Key>
> {
  /**
   * Element storage, a doubly linked list in traversal order.
   *
   * @internal
   */
  protected declare data_: SetElementList<Key, false, TreeMultiSet<Key>>;
  /**
   * Red-black tree that indexes the elements by key.
   */
  private tree_!: KeyTree<Key, TreeMultiSet.Iterator<Key>>;

  /* ---------------------------------------------------------
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty multiset.
   *
   * @param comp Strict weak ordering: returns `true` when the first argument
   * precedes the second. Defaults to {@link less}.
   */
  public constructor(comp?: Comparator<Key>);

  /**
   * Create a multiset from the elements of an array.
   *
   * Takes `O(N log N)` time, or linear time for sorted elements.
   *
   * Passes the elements to `push` as call arguments, or to `assign` as a range
   * when they number more than 32,768.
   *
   * @param items Elements to insert.
   * @param comp Strict weak ordering: returns `true` when the first argument
   * precedes the second. Defaults to {@link less}.
   */
  public constructor(items: Key[], comp?: Comparator<Key>);

  /**
   * Create a copy of a multiset, with its comparator.
   *
   * Takes linear time.
   *
   * @param obj Multiset to copy.
   */
  public constructor(obj: TreeMultiSet<Key>);

  /**
   * Create a multiset from the elements of `[first, last)`.
   *
   * Takes `O(N log N)` time, or linear time for a sorted range.
   *
   * @param first Start of the range.
   * @param last End of the range.
   * @param comp Strict weak ordering: returns `true` when the first argument
   * precedes the second. Defaults to {@link less}.
   */
  public constructor(
    first: Readonly<IForwardIterator<Key>>,
    last: Readonly<IForwardIterator<Key>>,
    comp?: Comparator<Key>,
  );

  public constructor(
    ...args: _Associative_arguments<
      Key,
      TreeMultiSet<Key>,
      [comp?: Comparator<Key>]
    >
  ) {
    super((thisArg) => new SetElementList(thisArg));

    const container: TreeMultiSet<Key> = this;
    _Construct_tree(container, TreeMultiSet, args, (comp) => {
      this.tree_ = new KeyTree(comp, (it) => it.value);
    });
  }

  /**
   * Erase every element.
   */
  public clear(): void {
    super.clear();

    this.tree_.clear();
  }

  /**
   * Exchange the elements and orderings of this multiset and `obj`.
   *
   * Iterators stay valid and then belong to the other multiset.
   *
   * @param obj Multiset to exchange with.
   */
  public swap(obj: TreeMultiSet<Key>): void {
    // SWAP CONTENTS
    [this.data_, obj.data_] = [obj.data_, this.data_];
    SetElementList._Swap_associative(this.data_, obj.data_);

    // SWAP RB-TREE
    [this.tree_, obj.tree_] = [obj.tree_, this.tree_];
  }

  /**
   * Relink every node of `source` into this multiset.
   *
   * @param source Multiset whose elements are transferred.
   *
   * @internal
   */
  public merge(source: TreeMultiSet<Key>): void {
    // RELINKING ITS OWN NODES WOULD NEVER END ITS TRAVERSAL
    if (source === this) return;

    let it: TreeMultiSet.Iterator<Key> = source.begin();
    while (!it.equals(source.end())) {
      const node: TreeMultiSet.Iterator<Key> = it;
      it = it.next();

      const pos: TreeMultiSet.Iterator<Key> = _Place_multi<
        Key,
        TreeMultiSet.Iterator<Key>
      >(this, (elem) => elem.value, node.value, this.end());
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
   * Find the first element whose key does not precede `key`.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns An iterator to the element, or `end()` when every key precedes
   * `key`.
   */
  public lower_bound(key: Key): TreeMultiSet.Iterator<Key> {
    return this.tree_.lower_bound(key) ?? this.end();
  }

  /**
   * Find the first element whose key follows `key`.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns An iterator to the element, or `end()` when no key follows
   * `key`.
   */
  public upper_bound(key: Key): TreeMultiSet.Iterator<Key> {
    return this.tree_.upper_bound(key) ?? this.end();
  }

  /* ---------------------------------------------------------
        POST-PROCESS
    --------------------------------------------------------- */
  /**
   * Add the elements of `[first, last)` to the tree.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  protected _Handle_insert(
    first: TreeMultiSet.Iterator<Key>,
    last: TreeMultiSet.Iterator<Key>,
  ): void {
    for (; !first.equals(last); first = first.next())
      this.tree_.insert(first, first.prev(), first.next());
  }

  /**
   * Remove the elements of `[first, last)` from the tree.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  protected _Handle_erase(
    first: TreeMultiSet.Iterator<Key>,
    last: TreeMultiSet.Iterator<Key>,
  ): void {
    // THE STORAGE HAS UNLINKED THE RANGE, SO ONE ELEMENT PRECEDES ALL OF IT
    const prev: TreeMultiSet.Iterator<Key> = first.prev();
    for (; !first.equals(last); first = first.next())
      this.tree_.erase(first, prev);
  }
}

/**
 * Iterator types of {@link TreeMultiSet}.
 */
export namespace TreeMultiSet {
  // HEAD
  /**
   * Iterator over the elements of a {@link TreeMultiSet}.
   */
  export type Iterator<Key> = SetElementList.Iterator<
    Key,
    false,
    TreeMultiSet<Key>
  >;

  /**
   * Reverse iterator over the elements of a {@link TreeMultiSet}.
   */
  export type ReverseIterator<Key> = SetElementList.ReverseIterator<
    Key,
    false,
    TreeMultiSet<Key>
  >;

  // BODY
  /**
   * Class of the iterators of a {@link TreeMultiSet}.
   */
  export const Iterator: typeof SetElementList.Iterator =
    SetElementList.Iterator;
  /**
   * Class of the reverse iterators of a {@link TreeMultiSet}.
   */
  export const ReverseIterator: typeof SetElementList.ReverseIterator =
    SetElementList.ReverseIterator;
}
