//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { SetElementList } from "../internal/container/associative/SetElementList";
import { UniqueTreeSet } from "../internal/container/associative/UniqueTreeSet";
import { _Associative_arguments } from "../internal/container/associative/_Associative_arguments";
import { _Construct_tree } from "../internal/container/associative/_Construct_tree";
import { _Place_unique } from "../internal/container/associative/_Place_unique";
import { Comparator } from "../internal/functional/Comparator";
import { KeyTree } from "../internal/tree/KeyTree";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { Pair } from "../utility/Pair";

/**
 * Ordered set with unique keys, the counterpart of C++ `std::set`.
 *
 * Elements are kept in a linked list in key order and indexed by a red-black
 * tree. Lookup, insertion and erasure by key take `O(log N)` time.
 * Insertion at a correct hint and erasure by iterator take amortized constant
 * time. Insertion invalidates no iterator; erasure
 * invalidates only iterators to the erased elements.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class TreeSet<Key> extends UniqueTreeSet<
  Key,
  TreeSet<Key>,
  TreeSet.Iterator<Key>,
  TreeSet.ReverseIterator<Key>
> {
  /**
   * Element storage, a doubly linked list in traversal order.
   *
   * @internal
   */
  protected declare data_: SetElementList<Key, true, TreeSet<Key>>;
  /**
   * Red-black tree that indexes the elements by key.
   */
  private tree_!: KeyTree<Key, TreeSet.Iterator<Key>>;

  /* ---------------------------------------------------------
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty set.
   *
   * @param comp Strict weak ordering: returns `true` when the first argument
   * precedes the second. Defaults to {@link less}.
   */
  public constructor(comp?: Comparator<Key>);

  /**
   * Create a set from the elements of an array.
   *
   * Skips each element whose key is equivalent to an earlier one. Takes
   * `O(N log N)` time, or linear time for sorted elements.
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
   * Create a copy of a set, with its comparator.
   *
   * Takes linear time.
   *
   * @param container Set to copy.
   */
  public constructor(container: TreeSet<Key>);

  /**
   * Create a set from the elements of `[first, last)`.
   *
   * Skips each element whose key is equivalent to an earlier one. Takes
   * `O(N log N)` time, or linear time for a sorted range.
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
    ...args: _Associative_arguments<Key, TreeSet<Key>, [comp?: Comparator<Key>]>
  ) {
    super((thisArg) => new SetElementList(thisArg));

    const container: TreeSet<Key> = this;
    _Construct_tree(container, TreeSet, args, (comp) => {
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
   * Exchange the elements and orderings of this set and `obj`.
   *
   * Iterators stay valid and then belong to the other set.
   *
   * @param obj Set to exchange with.
   */
  public swap(obj: TreeSet<Key>): void {
    // SWAP CONTENTS
    [this.data_, obj.data_] = [obj.data_, this.data_];
    SetElementList._Swap_associative(this.data_, obj.data_);

    // SWAP RB-TREE
    [this.tree_, obj.tree_] = [obj.tree_, this.tree_];
  }

  /**
   * Relink the nodes of `source` whose keys are absent into this set.
   *
   * @param source Set whose elements are transferred.
   *
   * @internal
   */
  public merge(source: TreeSet<Key>): void {
    // A SORTED SOURCE GOES ON AFTER THE LAST PLACE
    let hint: TreeSet.Iterator<Key> = this.end();
    let it: TreeSet.Iterator<Key> = source.begin();
    while (!it.equals(source.end())) {
      const node: TreeSet.Iterator<Key> = it;
      it = it.next();

      const place: Pair<TreeSet.Iterator<Key>, boolean> = _Place_unique<
        Key,
        TreeSet.Iterator<Key>
      >(this, (elem) => elem.value, node.value, hint);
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
   * Find the first element whose key does not precede `key`.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns An iterator to the element, or `end()` when every key precedes
   * `key`.
   */
  public lower_bound(key: Key): TreeSet.Iterator<Key> {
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
  public upper_bound(key: Key): TreeSet.Iterator<Key> {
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
    first: TreeSet.Iterator<Key>,
    last: TreeSet.Iterator<Key>,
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
    first: TreeSet.Iterator<Key>,
    last: TreeSet.Iterator<Key>,
  ): void {
    // THE STORAGE HAS UNLINKED THE RANGE, SO ONE ELEMENT PRECEDES ALL OF IT
    const prev: TreeSet.Iterator<Key> = first.prev();
    for (; !first.equals(last); first = first.next())
      this.tree_.erase(first, prev);
  }
}

/**
 * Iterator types of {@link TreeSet}.
 */
export namespace TreeSet {
  // HEAD
  /**
   * Iterator over the elements of a {@link TreeSet}.
   */
  export type Iterator<Key> = SetElementList.Iterator<Key, true, TreeSet<Key>>;

  /**
   * Reverse iterator over the elements of a {@link TreeSet}.
   */
  export type ReverseIterator<Key> = SetElementList.ReverseIterator<
    Key,
    true,
    TreeSet<Key>
  >;

  // BODY
  /**
   * Class of the iterators of a {@link TreeSet}.
   */
  export const Iterator: typeof SetElementList.Iterator =
    SetElementList.Iterator;
  /**
   * Class of the reverse iterators of a {@link TreeSet}.
   */
  export const ReverseIterator: typeof SetElementList.ReverseIterator =
    SetElementList.ReverseIterator;
}
