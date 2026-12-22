//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IPlaced } from "../container/associative/IPlaced";
import { Comparator } from "../functional/Comparator";
import { Color } from "./Color";
import { XTreeNode } from "./XTreeNode";

/**
 * Red-black tree that indexes the elements of a tree container.
 *
 * Rudolf Bayer invented the structure in 1972, as the symmetric binary
 * B-tree. The insertion and erasure cases follow `insert_case1` to
 * `insert_case5` and `delete_case1` to `delete_case6` of the cited revision.
 * Searches and erasures take `O(log N)` time, and so do insertions that name no
 * neighbor of the new value.
 *
 * @see https://en.wikipedia.org/w/index.php?title=Red%E2%80%93black_tree&oldid=697451338
 *
 * @template T Stored value, which records its node as {@link IPlaced} defines:
 * an iterator of the container. One tree at a time can hold it.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export abstract class XTree<T extends object> {
  /**
   * Root node, or `null` when the tree is empty.
   */
  protected root_: XTreeNode<T> | null;

  /**
   * Strict weak ordering of the stored values.
   */
  private comp_: Comparator<T>;

  /* ---------------------------------------------------------
        CONSTRUCTOR
    --------------------------------------------------------- */
  /**
   * Create an empty tree.
   *
   * @param comp Strict weak ordering of the stored values.
   */
  protected constructor(comp: Comparator<T>) {
    this.root_ = null;

    this.comp_ = comp;
  }

  /**
   * Remove every node.
   */
  public clear(): void {
    this.root_ = null;
  }

  /* =========================================================
        ACCESSORS
            - GETTERS
            - COMPARISON
    ============================================================
        GETTERS
    --------------------------------------------------------- */
  /**
   * Find the node equivalent to `val`, or else the last node of the search.
   *
   * @param val Value to search for.
   * @returns The node holding a value equivalent to `val`, or else the node
   * under which `val` would be inserted, or `null` when the tree is empty.
   */
  public nearest(val: T): XTreeNode<T> | null {
    // NEED NOT TO ITERATE
    if (this.root_ === null) return null;

    //----
    // ITERATE
    //----
    let ret: XTreeNode<T> | null = this.root_;

    while (true) {
      // UNTIL MEET THE MATCHED VALUE OR FINAL BRANCH
      let my_node: XTreeNode<T> | null = null;

      // COMPARE
      if (this.comp_(val, ret.value)) my_node = ret.left;
      else if (this.comp_(ret.value, val)) my_node = ret.right;
      else return ret; // MATCHED VALUE

      // FINAL BRANCH? OR KEEP GOING
      if (my_node !== null) ret = my_node;
      else break;
    }
    return ret; // DIFFERENT NODE
  }

  /**
   * Find the node with the greatest value in the subtree of `node`.
   *
   * @param node Root of the subtree.
   */
  private _Fetch_maximum(node: XTreeNode<T>): XTreeNode<T> {
    while (node.right !== null) node = node.right;

    return node;
  }

  /* =========================================================
        ELEMENTS I/O
            - INSERT
            - ERASE
            - COLOR
            - ROTATION
    ============================================================
        INSERT
    --------------------------------------------------------- */
  /**
   * Insert a node holding `val` and restore the red-black properties.
   *
   * Next to a neighbor, it takes amortized constant time and no comparison.
   * Without neighbors, it searches for the position in `O(log N)` time.
   *
   * @param val Value to insert. No stored value may be equivalent to it.
   * @param prev Value that directly precedes `val` in the order. One that no
   * node holds counts as omitted.
   * @param next Value that directly follows `val` in the order. One that no
   * node holds counts as omitted.
   */
  public insert(val: T, prev?: T, next?: T): void {
    const node: XTreeNode<T> = new XTreeNode<T>(val, Color.RED);
    const before: XTreeNode<T> | undefined = prev && _Get_node(prev);
    const after: XTreeNode<T> | undefined = next && _Get_node(next);

    // OF TWO ADJACENT NODES, ONE LIES BELOW THE OTHER, WHOSE CHILD ON THAT SIDE
    // IS FREE. A SEARCH REPLACES NEIGHBORS THAT ARE NOT ADJACENT, WHICH AN
    // INCONSISTENT COMPARATOR CAN LEAVE
    if (after !== undefined && after.left === null) {
      node.parent = after;
      after.left = node;
    } else if (before !== undefined && before.right === null) {
      node.parent = before;
      before.right = node;
    } else {
      const parent: XTreeNode<T> | null = this.nearest(val);
      node.parent = parent;

      if (parent === null) this.root_ = node;
      else if (this.comp_(val, parent.value)) parent.left = node;
      else parent.right = node;
    }

    _Set_node(val, node);
    this._Insert_case1(node);
  }

  /**
   * Paint a new root black, or else go on to the next case.
   *
   * @param n Red node, new or repainted.
   */
  private _Insert_case1(n: XTreeNode<T>): void {
    if (n.parent === null) n.color = Color.BLACK;
    else this._Insert_case2(n);
  }

  /**
   * Stop when the parent is black, or else go on to the next case.
   *
   * @param n Red node with a parent.
   */
  private _Insert_case2(n: XTreeNode<T>): void {
    if (this._Fetch_color(n.parent) === Color.BLACK) return;
    else this._Insert_case3(n);
  }

  /**
   * Recolor when the uncle is red, or else go on to the next case.
   *
   * Repaints the parent and the uncle black and the grandparent red, then
   * restarts from the grandparent.
   *
   * @param n Red node with a red parent.
   */
  private _Insert_case3(n: XTreeNode<T>): void {
    if (this._Fetch_color(n.uncle) === Color.RED) {
      n.parent!.color = Color.BLACK;
      n.uncle!.color = Color.BLACK;
      n.grand!.color = Color.RED;

      this._Insert_case1(n.grand!);
    } else this._Insert_case4(n);
  }

  /**
   * Rotate an inner grandchild to the outside, then go on to the next case.
   *
   * @param n Red node with a red parent and a black uncle.
   */
  private _Insert_case4(n: XTreeNode<T>): void {
    if (n === n.parent!.right && n.parent === n.grand!.left) {
      this._Rotate_left(n.parent!);
      n = n.left!;
    } else if (n === n.parent!.left && n.parent === n.grand!.right) {
      this._Rotate_right(n.parent!);
      n = n.right!;
    }

    this._Insert_case5(n);
  }

  /**
   * Rotate at the grandparent and swap its color with the parent's.
   *
   * @param n Red outer grandchild with a red parent and a black uncle.
   */
  private _Insert_case5(n: XTreeNode<T>): void {
    n.parent!.color = Color.BLACK;
    n.grand!.color = Color.RED;

    if (n === n.parent!.left && n.parent === n.grand!.left)
      this._Rotate_right(n.grand!);
    else this._Rotate_left(n.grand!);
  }

  /* ---------------------------------------------------------
        ERASE
    --------------------------------------------------------- */
  /**
   * Remove the node holding `val` and restore the red-black properties.
   *
   * A node with two children takes the value of its in-order predecessor,
   * whose node is removed instead.
   *
   * Does nothing when no node holds a value equivalent to `val`. After the
   * search, checks the equivalence with up to two more comparisons.
   *
   * @param val Value to remove.
   */
  public erase(val: T): void {
    let node: XTreeNode<T> | null = this.nearest(val);
    if (
      node === null ||
      this.comp_(val, node.value) ||
      this.comp_(node.value, val)
    )
      return; // UNABLE TO FIND THE MATCHED NODE

    _Set_node(node.value, undefined);
    if (node.left !== null && node.right !== null) {
      const pred: XTreeNode<T> = this._Fetch_maximum(node.left);

      node.value = pred.value;
      _Set_node(node.value, node);
      node = pred;
    }

    const child: XTreeNode<T> | null =
      node.right === null ? node.left : node.right;
    if (this._Fetch_color(node) === Color.BLACK) {
      node.color = this._Fetch_color(child);
      this._Erase_case1(node);
    }
    this._Replace_node(node, child);

    if (this._Fetch_color(this.root_) === Color.RED)
      this.root_!.color = Color.BLACK;
  }

  /**
   * Stop at the root, or else go on to the next case.
   *
   * @param n Node with one black too few on its paths.
   */
  private _Erase_case1(n: XTreeNode<T>): void {
    if (n.parent === null) return;
    else this._Erase_case2(n);
  }

  /**
   * Rotate a red sibling above the parent, then go on to the next case.
   *
   * @param n Node with one black too few on its paths, not the root.
   */
  private _Erase_case2(n: XTreeNode<T>): void {
    if (this._Fetch_color(n.sibling) === Color.RED) {
      n.parent!.color = Color.RED;
      n.sibling!.color = Color.BLACK;

      if (n === n.parent!.left) this._Rotate_left(n.parent!);
      else this._Rotate_right(n.parent!);
    }

    this._Erase_case3(n);
  }

  /**
   * Recolor when the parent, the sibling and its children are all black.
   *
   * Repaints the sibling red and restarts from the parent. In any other
   * coloring, goes on to the next case.
   *
   * @param n Node with one black too few on its paths, not the root.
   */
  private _Erase_case3(n: XTreeNode<T>): void {
    if (
      this._Fetch_color(n.parent) === Color.BLACK &&
      this._Fetch_color(n.sibling) === Color.BLACK &&
      this._Fetch_color(n.sibling!.left) === Color.BLACK &&
      this._Fetch_color(n.sibling!.right) === Color.BLACK
    ) {
      n.sibling!.color = Color.RED;
      this._Erase_case1(n.parent!);
    } else this._Erase_case4(n);
  }

  /**
   * Recolor when the parent is red and the sibling and its children are black.
   *
   * Swaps the colors of the parent and the sibling. In any other coloring,
   * goes on to the next case.
   *
   * @param N Node with one black too few on its paths, not the root.
   */
  private _Erase_case4(N: XTreeNode<T>): void {
    if (
      this._Fetch_color(N.parent) === Color.RED &&
      N.sibling !== null &&
      this._Fetch_color(N.sibling) === Color.BLACK &&
      this._Fetch_color(N.sibling.left) === Color.BLACK &&
      this._Fetch_color(N.sibling.right) === Color.BLACK
    ) {
      N.sibling.color = Color.RED;
      N.parent!.color = Color.BLACK;
    } else this._Erase_case5(N);
  }

  /**
   * Rotate a red inner child of a black sibling to the outside.
   *
   * Goes on to the next case in either event.
   *
   * @param n Node with one black too few on its paths, not the root.
   */
  private _Erase_case5(n: XTreeNode<T>): void {
    if (
      n === n.parent!.left &&
      n.sibling !== null &&
      this._Fetch_color(n.sibling) === Color.BLACK &&
      this._Fetch_color(n.sibling.left) === Color.RED &&
      this._Fetch_color(n.sibling.right) === Color.BLACK
    ) {
      n.sibling.color = Color.RED;
      n.sibling.left!.color = Color.BLACK;

      this._Rotate_right(n.sibling);
    } else if (
      n === n.parent!.right &&
      n.sibling !== null &&
      this._Fetch_color(n.sibling) === Color.BLACK &&
      this._Fetch_color(n.sibling.left) === Color.BLACK &&
      this._Fetch_color(n.sibling.right) === Color.RED
    ) {
      n.sibling.color = Color.RED;
      n.sibling.right!.color = Color.BLACK;

      this._Rotate_left(n.sibling);
    }
    this._Erase_case6(n);
  }

  /**
   * Rotate at the parent and recolor, given a red outer child of the sibling.
   *
   * @param n Node with one black too few on its paths, not the root.
   */
  private _Erase_case6(n: XTreeNode<T>): void {
    n.sibling!.color = this._Fetch_color(n.parent);
    n.parent!.color = Color.BLACK;

    if (n === n.parent!.left) {
      n.sibling!.right!.color = Color.BLACK;
      this._Rotate_left(n.parent!);
    } else {
      n.sibling!.left!.color = Color.BLACK;
      this._Rotate_right(n.parent!);
    }
  }

  /* ---------------------------------------------------------
        ROTATION
    --------------------------------------------------------- */
  /**
   * Rotate the subtree of `node` left, so its right child takes its place.
   *
   * @param node Node with a right child.
   */
  private _Rotate_left(node: XTreeNode<T>): void {
    // THE CALLERS ROTATE ONLY AROUND A NODE WITH A RIGHT CHILD
    const right: XTreeNode<T> = node.right!;
    this._Replace_node(node, right);

    node.right = right.left;
    if (right.left !== null) right.left.parent = node;

    right.left = node;
    node.parent = right;
  }

  /**
   * Rotate the subtree of `node` right, so its left child takes its place.
   *
   * @param node Node with a left child.
   */
  private _Rotate_right(node: XTreeNode<T>): void {
    // THE CALLERS ROTATE ONLY AROUND A NODE WITH A LEFT CHILD
    const left: XTreeNode<T> = node.left!;
    this._Replace_node(node, left);

    node.left = left.right;
    if (left.right !== null) left.right.parent = node;

    left.right = node;
    node.parent = left;
  }

  /**
   * Put `newNode` in the place of `oldNode` under the parent of `oldNode`.
   *
   * @param oldNode Node to replace.
   * @param newNode Node to put in its place, or `null` to detach `oldNode`.
   */
  private _Replace_node(
    oldNode: XTreeNode<T>,
    newNode: XTreeNode<T> | null,
  ): void {
    if (oldNode.parent === null) this.root_ = newNode;
    else {
      if (oldNode === oldNode.parent.left) oldNode.parent.left = newNode;
      else oldNode.parent.right = newNode;
    }

    if (newNode !== null) newNode.parent = oldNode.parent;
  }

  /* ---------------------------------------------------------
        COLOR
    --------------------------------------------------------- */
  /**
   * Get the color of a node, where a missing node counts as black.
   *
   * @param node Node, or `null` for a missing child.
   */
  private _Fetch_color(node: XTreeNode<T> | null): Color {
    if (node === null) return Color.BLACK;
    else return node.color;
  }
}

/**
 * Get the node that holds a value, or `undefined` when none does.
 *
 * @param val Value to look up.
 */
function _Get_node<T extends object>(val: T): XTreeNode<T> | undefined {
  return (val as IPlaced<XTreeNode<T>>).place_;
}

/**
 * Record the node that holds a value.
 *
 * @param val Value to change.
 * @param node Node that holds it, or `undefined` when none does.
 */
function _Set_node<T extends object>(
  val: T,
  node: XTreeNode<T> | undefined,
): void {
  (val as IPlaced<XTreeNode<T>>).place_ = node;
}
