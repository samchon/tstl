//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { ITreeMap } from "../../base/container/ITreeMap";
import { MapElementList } from "../container/associative/MapElementList";
import { Comparator } from "../functional/Comparator";
import { XTree } from "./XTree";
import { XTreeNode } from "./XTreeNode";

/**
 * Red-black tree that indexes the entries of a tree map by key.
 *
 * Each node holds the iterator to one entry of the map's linked list.
 *
 * @template T Type of the mapped values.
 * @template Unique `true` when the map keeps at most one entry per key.
 * @template Source Map whose entries the tree indexes.
 */
export abstract class MapTree<
  Key,
  T,
  Unique extends boolean,
  Source extends ITreeMap<
    Key,
    T,
    Unique,
    Source,
    MapElementList.Iterator<Key, T, Unique, Source>,
    MapElementList.ReverseIterator<Key, T, Unique, Source>
  >,
> extends XTree<MapElementList.Iterator<Key, T, Unique, Source>> {
  /**
   * Map whose entries the tree indexes.
   */
  private source_: Source;

  /**
   * Strict weak ordering of the keys.
   */
  private key_compare_: Comparator<Key>;

  /* ---------------------------------------------------------
        CONSTRUCTOR
    --------------------------------------------------------- */
  /**
   * Create an empty tree for `source`.
   *
   * @param source Map whose entries the tree indexes.
   * @param comp Strict weak ordering of the keys.
   * @param it_comp Strict weak ordering of the nodes' iterators.
   */
  public constructor(
    source: Source,
    comp: Comparator<Key>,
    it_comp: Comparator<MapElementList.Iterator<Key, T, Unique, Source>>,
  ) {
    super(it_comp);
    this.source_ = source;

    this.key_compare_ = comp;
  }

  /**
   * Exchange the maps of two trees, before the maps swap their trees.
   *
   * @param x First tree.
   * @param y Second tree.
   *
   * @internal
   */
  public static _Swap_source<
    Key,
    T,
    Unique extends boolean,
    Source extends ITreeMap<
      Key,
      T,
      Unique,
      Source,
      MapElementList.Iterator<Key, T, Unique, Source>,
      MapElementList.ReverseIterator<Key, T, Unique, Source>
    >,
  >(
    x: MapTree<Key, T, Unique, Source>,
    y: MapTree<Key, T, Unique, Source>,
  ): void {
    [x.source_, y.source_] = [y.source_, x.source_];
  }

  /**
   * Add the entry at `val`, next to its neighbors in the map, to the tree.
   *
   * @param val Iterator to the new entry.
   */
  public insert(val: MapElementList.Iterator<Key, T, Unique, Source>): void {
    super.insert(val, val.prev(), val.next());
  }

  /* ---------------------------------------------------------
        FINDERS
    --------------------------------------------------------- */
  /**
   * Find the node where a search for `key` ends.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns A node whose key is equivalent to `key` when one exists,
   * otherwise the last node on the search path; `null` for an empty tree.
   */
  public abstract nearest_by_key(
    key: Key,
  ): XTreeNode<MapElementList.Iterator<Key, T, Unique, Source>> | null;

  /**
   * Find the first entry whose key does not precede `key`.
   *
   * Takes `O(log N)` time.
   *
   * @param key Key to search for.
   * @returns Iterator to the entry, or the map's `end()` when every key
   * precedes `key`.
   */
  public lower_bound(
    key: Key,
  ): MapElementList.Iterator<Key, T, Unique, Source> {
    const node: XTreeNode<
      MapElementList.Iterator<Key, T, Unique, Source>
    > | null = this.nearest_by_key(key);

    if (node === null) return this.source().end();
    else if (this.key_comp()(node.value.first, key))
      // it < key
      return node.value.next();
    else return node.value;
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
  public abstract upper_bound(
    key: Key,
  ): MapElementList.Iterator<Key, T, Unique, Source>;

  /* ---------------------------------------------------------
        ACCECSSORS
    --------------------------------------------------------- */
  /**
   * Get the map whose entries the tree indexes.
   */
  public source(): Source {
    return this.source_;
  }

  /**
   * Get the strict weak ordering of the keys.
   */
  public key_comp(): Comparator<Key> {
    return this.key_compare_;
  }
}
