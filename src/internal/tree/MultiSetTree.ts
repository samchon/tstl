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
 * Red-black tree that indexes the iterators of a tree multiset.
 *
 * The tree orders iterators with equivalent keys by their `get_uid`, issued
 * at insertion, so no two iterators in the tree are equivalent.
 *
 * @template Source Set that owns the tree.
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
   * Create an empty tree for a set.
   *
   * @param source Set that owns the tree.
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
   * Issue the iterator's `get_uid`, then insert its node.
   *
   * @param val Iterator to insert.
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
   * Find the node of a key equivalent to `key`, or else the last node visited.
   *
   * On each equivalent key, the search records the node and goes on to the
   * child that `equal_mover` picks.
   *
   * @param key Key to search for.
   * @param equal_mover Picks the child to visit after an equivalent key: the
   * left one finds the first such key, the right one the last.
   * @returns The last recorded node, or else the node under which `key`
   * would be inserted, or `null` when the tree is empty.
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
   * Find the node of a key equivalent to `val`, or else the last node visited.
   *
   * @param val Key to search for.
   * @returns The node of the first key equivalent to `val` in traversal
   * order, or else the node under which `val` would be inserted, or `null`
   * when the tree is empty.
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
