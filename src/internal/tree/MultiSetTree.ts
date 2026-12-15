//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { get_uid } from "../../functional/get_uid";
import { MultiTreeSet } from "../container/associative/MultiTreeSet";
import { SetElementList } from "../container/associative/SetElementList";
import { Comparator } from "../functional/Comparator";
import { SetTree } from "./SetTree";
import { XTreeNode } from "./XTreeNode";

/**
 * Red-black tree that indexes the elements of a tree multiset.
 *
 * Nodes with equivalent keys are ordered by the `get_uid` of their
 * iterators, issued at insertion, so they keep insertion order.
 *
 * @template Source Set whose elements the tree indexes.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class MultiSetTree<
  Key,
  Source extends MultiTreeSet<
    Key,
    Source,
    SetElementList.Iterator<Key, false, Source>,
    SetElementList.ReverseIterator<Key, false, Source>
  >,
> extends SetTree<Key, false, Source> {
  /* ---------------------------------------------------------
        CONSTRUCTOR
    --------------------------------------------------------- */
  /**
   * Create an empty tree for `source`, ordering the nodes by key, then id.
   *
   * @param source Set whose elements the tree indexes.
   * @param comp Strict weak ordering of the keys.
   */
  public constructor(source: Source, comp: Comparator<Key>) {
    super(
      source,
      comp,
      function (
        x: SetElementList.Iterator<Key, false, Source>,
        y: SetElementList.Iterator<Key, false, Source>,
      ): boolean {
        const ret: boolean = comp(x.value, y.value);
        if (!ret && !comp(y.value, x.value)) return get_uid(x) < get_uid(y);
        else return ret;
      },
    );
  }

  /**
   * Add the element at `val` to the tree.
   *
   * Issues the iterator's `get_uid` first, so that it sorts after the
   * elements with an equivalent key already in the tree.
   *
   * @param val Iterator to the new element.
   */
  public insert(val: SetElementList.Iterator<Key, false, Source>): void {
    // ISSUE UID BEFORE INSERTION
    get_uid(val);
    super.insert(val);
  }

  /* ---------------------------------------------------------
        FINDERS
    --------------------------------------------------------- */
  /**
   * Find the node where a search for `key` ends.
   *
   * On a node with an equivalent key, the search records it and continues
   * to the child that `equal_mover` picks.
   *
   * @param key Key to search for.
   * @param equal_mover Picks the child to visit after a node with an
   * equivalent key: the left one finds the first such node, the right one
   * the last.
   * @returns The last node with an equivalent key on the search path, or the
   * last node visited when there is none; `null` for an empty tree.
   */
  private _Nearest_by_key(
    key: Key,
    equal_mover: (
      node: XTreeNode<SetElementList.Iterator<Key, false, Source>>,
    ) => XTreeNode<SetElementList.Iterator<Key, false, Source>> | null,
  ): XTreeNode<SetElementList.Iterator<Key, false, Source>> | null {
    // NEED NOT TO ITERATE
    if (this.root_ === null) return null;

    //----
    // ITERATE
    //----
    let ret: XTreeNode<SetElementList.Iterator<Key, false, Source>> =
      this.root_;
    let matched: XTreeNode<SetElementList.Iterator<Key, false, Source>> | null =
      null;

    while (true) {
      const candidate: SetElementList.Iterator<Key, false, Source> = ret.value;
      let node: XTreeNode<SetElementList.Iterator<Key, false, Source>> | null =
        null;

      // COMPARE
      if (this.key_comp()(key, candidate.value)) node = ret.left;
      else if (this.key_comp()(candidate.value, key)) node = ret.right;
      else {
        // EQUAL, RESERVE THAT POINT
        matched = ret;
        node = equal_mover(ret);
      }

      // ULTIL CHILD NODE EXISTS
      if (node === null) break;
      else ret = node;
    }

    // RETURNS -> MATCHED OR NOT
    return matched !== null ? matched : ret;
  }

  /**
   * Find the node where a search for `val` ends.
   *
   * Takes `O(log N)` time.
   *
   * @param val Key to search for.
   * @returns The first node whose key is equivalent to `val` when one exists,
   * otherwise the last node on the search path; `null` for an empty tree.
   */
  public nearest_by_key(
    val: Key,
  ): XTreeNode<SetElementList.Iterator<Key, false, Source>> | null {
    return this._Nearest_by_key(val, function (node) {
      return node.left;
    });
  }

  /**
   * Find the first element whose key follows `val`.
   *
   * Takes `O(log N)` time.
   *
   * @param val Key to search for.
   * @returns An iterator to the element, or the set's `end()` when no key
   * follows `val`.
   */
  public upper_bound(val: Key): SetElementList.Iterator<Key, false, Source> {
    // FIND MATCHED NODE
    const node: XTreeNode<SetElementList.Iterator<Key, false, Source>> | null =
      this._Nearest_by_key(val, function (node) {
        return node.right;
      });
    if (node === null)
      // NOTHING
      return this.source().end();

    // MUST BE it.first > key
    const it: SetElementList.Iterator<Key, false, Source> = node.value;

    if (this.key_comp()(val, it.value)) return it;
    else return it.next();
  }
}
