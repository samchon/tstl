//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { ITreeSet } from "../../base/container/ITreeSet";
import { SetElementList } from "../container/associative/SetElementList";
import { Comparator } from "../functional/Comparator";
import { XTree } from "./XTree";
import { XTreeNode } from "./XTreeNode";

/**
 * Red-black tree that indexes the elements of a tree set by key.
 *
 * Each node holds the iterator to one element of the set's linked list.
 *
 * @template Unique `true` when equivalent keys are unique, `false` when the
 * set permits them.
 * @template Source Set whose elements the tree indexes.
 */
export abstract class SetTree<
  Key,
  Unique extends boolean,
  Source extends ITreeSet<
    Key,
    Unique,
    Source,
    SetElementList.Iterator<Key, Unique, Source>,
    SetElementList.ReverseIterator<Key, Unique, Source>
  >,
> extends XTree<SetElementList.Iterator<Key, Unique, Source>> {
  /**
   * Set whose elements the tree indexes.
   */
  private source_: Source;

  /**
   * Strict weak ordering of the keys.
   */
  private key_comp_: Comparator<Key>;

  /* ---------------------------------------------------------
        CONSTRUCTOR
    --------------------------------------------------------- */
  /**
   * Create an empty tree for `set`.
   *
   * @param set Set whose elements the tree indexes.
   * @param comp Strict weak ordering of the keys.
   * @param it_comp Strict weak ordering of the nodes' iterators.
   */
  public constructor(
    set: Source,
    comp: Comparator<Key>,
    it_comp: Comparator<SetElementList.Iterator<Key, Unique, Source>>,
  ) {
    super(it_comp);
    this.source_ = set;

    this.key_comp_ = comp;
  }

  /**
   * Exchange the sets of two trees, before the sets swap their trees.
   *
   * @param x First tree.
   * @param y Second tree.
   *
   * @internal
   */
  public static _Swap_source<
    Key,
    Unique extends boolean,
    Source extends ITreeSet<
      Key,
      Unique,
      Source,
      SetElementList.Iterator<Key, Unique, Source>,
      SetElementList.ReverseIterator<Key, Unique, Source>
    >,
  >(x: SetTree<Key, Unique, Source>, y: SetTree<Key, Unique, Source>): void {
    [x.source_, y.source_] = [y.source_, x.source_];
  }

  /**
   * Add the element at `val`, next to its neighbors in the set, to the tree.
   *
   * @param val Iterator to the new element.
   */
  public insert(val: SetElementList.Iterator<Key, Unique, Source>): void {
    super.insert(val, val.prev(), val.next());
  }

  /* ---------------------------------------------------------
        FINDERS
    --------------------------------------------------------- */
  /**
   * Find the node where a search for `val` ends.
   *
   * Takes `O(log N)` time.
   *
   * @param val Key to search for.
   * @returns A node whose key is equivalent to `val` when one exists,
   * otherwise the last node on the search path; `null` for an empty tree.
   */
  public abstract nearest_by_key(
    val: Key,
  ): XTreeNode<SetElementList.Iterator<Key, Unique, Source>> | null;

  /**
   * Find the first element whose key does not precede `val`.
   *
   * Takes `O(log N)` time.
   *
   * @param val Key to search for.
   * @returns An iterator to the element, or the set's `end()` when every key
   * precedes `val`.
   */
  public lower_bound(val: Key): SetElementList.Iterator<Key, Unique, Source> {
    const node: XTreeNode<SetElementList.Iterator<Key, Unique, Source>> | null =
      this.nearest_by_key(val);

    if (node === null) return this.source_.end();
    else if (this.key_comp_(node.value.value, val))
      // it < key
      return node.value.next();
    else return node.value;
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
  public abstract upper_bound(
    val: Key,
  ): SetElementList.Iterator<Key, Unique, Source>;

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get the set whose elements the tree indexes.
   */
  public source(): Source {
    return this.source_;
  }

  /**
   * Get the strict weak ordering of the keys.
   */
  public key_comp(): Comparator<Key> {
    return this.key_comp_;
  }
}
