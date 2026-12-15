//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { get_uid } from "../../functional/get_uid";
import { MapElementList } from "../container/associative/MapElementList";
import { MultiTreeMap } from "../container/associative/MultiTreeMap";
import { Comparator } from "../functional/Comparator";
import { MapTree } from "./MapTree";
import { XTreeNode } from "./XTreeNode";

/**
 * Red-black tree that indexes the entries of a tree multimap.
 *
 * Nodes with equivalent keys are ordered by the `get_uid` of their
 * iterators, issued at insertion, so they keep insertion order.
 *
 * @template T Type of the mapped values.
 * @template Source Multimap whose entries the tree indexes.
 */
export class MultiMapTree<
  Key,
  T,
  Source extends MultiTreeMap<
    Key,
    T,
    Source,
    MapElementList.Iterator<Key, T, false, Source>,
    MapElementList.ReverseIterator<Key, T, false, Source>
  >,
> extends MapTree<Key, T, false, Source> {
  /* ---------------------------------------------------------
        CONSTRUCTOR
    --------------------------------------------------------- */
  /**
   * Create an empty tree for `source`, ordering the nodes by key, then id.
   *
   * @param source Multimap whose entries the tree indexes.
   * @param comp Strict weak ordering of the keys.
   */
  public constructor(source: Source, comp: Comparator<Key>) {
    super(
      source,
      comp,
      function (
        x: MapElementList.Iterator<Key, T, false, Source>,
        y: MapElementList.Iterator<Key, T, false, Source>,
      ): boolean {
        const ret: boolean = comp(x.first, y.first);

        if (!ret && !comp(y.first, x.first)) return get_uid(x) < get_uid(y);
        else return ret;
      },
    );
  }

  /**
   * Add the entry at `val` to the tree.
   *
   * Issues the iterator's `get_uid` first, so that it sorts after the entries
   * with an equivalent key already in the tree.
   *
   * @param val Iterator to the new entry.
   */
  public insert(val: MapElementList.Iterator<Key, T, false, Source>): void {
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
      node: XTreeNode<MapElementList.Iterator<Key, T, false, Source>>,
    ) => XTreeNode<MapElementList.Iterator<Key, T, false, Source>> | null,
  ): XTreeNode<MapElementList.Iterator<Key, T, false, Source>> | null {
    // NEED NOT TO ITERATE
    if (this.root_ === null) return null;

    //----
    // ITERATE
    //----
    let ret: XTreeNode<MapElementList.Iterator<Key, T, false, Source>> =
      this.root_;
    let matched: XTreeNode<
      MapElementList.Iterator<Key, T, false, Source>
    > | null = null;

    while (true) {
      const it: MapElementList.Iterator<Key, T, false, Source> = ret.value;
      let my_node: XTreeNode<
        MapElementList.Iterator<Key, T, false, Source>
      > | null = null;

      // COMPARE
      if (this.key_comp()(key, it.first)) my_node = ret.left;
      else if (this.key_comp()(it.first, key)) my_node = ret.right;
      else {
        // EQUAL, RESERVE THAT POINT
        matched = ret;
        my_node = equal_mover(ret);
      }

      // ULTIL CHILD NODE EXISTS
      if (my_node === null) break;
      else ret = my_node;
    }

    // RETURNS -> MATCHED OR NOT
    return matched !== null ? matched : ret;
  }

  /**
   * Find the node where a search for `key` ends.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns The first node whose key is equivalent to `key` when one exists,
   * otherwise the last node on the search path; `null` for an empty tree.
   */
  public nearest_by_key(
    key: Key,
  ): XTreeNode<MapElementList.Iterator<Key, T, false, Source>> | null {
    return this._Nearest_by_key(key, function (node) {
      return node.left;
    });
  }

  /**
   * Find the first entry whose key follows `key`.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns Iterator to the entry, or the map's `end()` when no key follows
   * `key`.
   */
  public upper_bound(key: Key): MapElementList.Iterator<Key, T, false, Source> {
    // FIND MATCHED NODE
    const node: XTreeNode<
      MapElementList.Iterator<Key, T, false, Source>
    > | null = this._Nearest_by_key(key, function (node) {
      return node.right;
    });
    if (node === null)
      // NOTHING
      return this.source().end();

    // MUST BE it.first > key
    const it: MapElementList.Iterator<Key, T, false, Source> = node.value;
    if (this.key_comp()(key, it.first)) return it;
    else return it.next();
  }
}
