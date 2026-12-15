//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { Color } from "./Color";

/**
 * Node in a red-black tree, with parent and child links.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class XTreeNode<T> {
  /**
   * Parent node, or `null` for the root.
   */
  public parent: XTreeNode<T> | null;
  /**
   * Left child, or `null`.
   */
  public left: XTreeNode<T> | null;
  /**
   * Right child, or `null`.
   */
  public right: XTreeNode<T> | null;

  /**
   * Stored value.
   */
  public value: T;
  /**
   * Color of the node.
   */
  public color: Color;

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create a node without parent or children.
   *
   * @param value Value to store.
   * @param color Initial color.
   */
  public constructor(value: T, color: Color) {
    this.value = value;
    this.color = color;

    this.parent = null;
    this.left = null;
    this.right = null;
  }

  /**
   * Parent of the parent, for a node that has a parent.
   */
  public get grand(): XTreeNode<T> | null {
    return this.parent!.parent;
  }

  /**
   * Other child of the parent, for a node that has a parent.
   */
  public get sibling(): XTreeNode<T> | null {
    if (this === this.parent!.left) return this.parent!.right;
    else return this.parent!.left;
  }

  /**
   * Sibling of the parent, for a node that has a grandparent.
   */
  public get uncle(): XTreeNode<T> | null {
    return this.parent!.sibling;
  }
}
