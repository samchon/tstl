//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { Comparator } from "../functional/Comparator";
import { XTree } from "./XTree";
import { XTreeNode } from "./XTreeNode";

/**
 * Red-black tree that finds the elements of a tree container by key.
 *
 * Each search compares once per level, so it takes `O(log N)` time and at most
 * `2 log2(N + 1)` comparisons.
 *
 * @template T Iterator of the container.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class KeyTree<Key, T extends object> extends XTree<T> {
  /**
   * Strict weak ordering of the keys.
   */
  private comp_: Comparator<Key>;

  /**
   * Function that reads the key of an element. Throws {@link OutOfRange} for
   * the `end()` of the container.
   */
  private key_of_: (elem: T) => Key;

  /* ---------------------------------------------------------
        CONSTRUCTOR
    --------------------------------------------------------- */
  /**
   * Create an empty tree.
   *
   * @param comp Strict weak ordering of the keys.
   * @param key_of Function that reads the key of an element. It must throw
   * {@link OutOfRange} for the `end()` of the container.
   */
  public constructor(comp: Comparator<Key>, key_of: (elem: T) => Key) {
    super();

    this.comp_ = comp;
    this.key_of_ = key_of;
  }

  /* ---------------------------------------------------------
        FINDERS
    --------------------------------------------------------- */
  /**
   * Get the strict weak ordering of the keys.
   */
  public key_comp(): Comparator<Key> {
    return this.comp_;
  }

  /**
   * Find the first element whose key does not precede `key`.
   *
   * @param key Key to search for.
   * @returns The element, or `null` when every key precedes `key`.
   */
  public lower_bound(key: Key): T | null {
    let ret: T | null = null;
    let node: XTreeNode<T> | null = this.root_;
    while (node !== null)
      if (this.comp_(this.key_of_(node.value), key)) node = node.right;
      else {
        ret = node.value;
        node = node.left;
      }
    return ret;
  }

  /**
   * Find the first element whose key follows `key`.
   *
   * @param key Key to search for.
   * @returns The element, or `null` when no key follows `key`.
   */
  public upper_bound(key: Key): T | null {
    let ret: T | null = null;
    let node: XTreeNode<T> | null = this.root_;
    while (node !== null)
      if (this.comp_(key, this.key_of_(node.value))) {
        ret = node.value;
        node = node.left;
      } else node = node.right;
    return ret;
  }

  /* ---------------------------------------------------------
        ERASE
    --------------------------------------------------------- */
  /**
   * Remove an element in amortized constant time, without a comparison.
   *
   * @param elem Element of the tree.
   * @param prev Element that directly precedes `elem`, or `end()`.
   * @throws {@link OutOfRange} when `elem` is the `end()` of the container.
   */
  public erase(elem: T, prev: T): void {
    this.key_of_(elem); // NO NODE HOLDS END(), WHOSE KEY THROWS
    super.erase(elem, prev);
  }
}
