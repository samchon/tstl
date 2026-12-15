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
 * Red-black tree that indexes the iterators of a tree set by key.
 *
 * @template Unique `true` when equivalent keys are unique, `false` when the
 * set permits them.
 * @template Source Set that owns the tree.
 *
 * @author Jeongho Nam - https://github.com/samchon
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
   * Set that owns the tree.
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
   * Create an empty tree for a set.
   *
   * @param set Set that owns the tree.
   * @param comp Strict weak ordering of the keys.
   * @param it_comp Strict weak ordering of the iterators in the tree.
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
   * Exchange the owning sets of two trees, after the sets exchanged trees.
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

  /* ---------------------------------------------------------
        FINDERS
    --------------------------------------------------------- */
  /**
   * Find the node of a key equivalent to `val`, or else the last node visited.
   *
   * @param val Key to search for.
   * @returns The node of the first key equivalent to `val` in traversal
   * order, or else the node under which `val` would be inserted, or `null`
   * when the tree is empty.
   */
  public abstract nearest_by_key(
    val: Key,
  ): XTreeNode<SetElementList.Iterator<Key, Unique, Source>> | null;

  /**
   * Find the first element whose key does not precede `val`.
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
   * Get the set that owns the tree.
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
