//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================

/**
 * Node of a hash bucket, which is a doubly linked chain.
 *
 * It keeps the hash of its key, so a rehash calls no hash function, and an
 * erasure unlinks it in constant time.
 *
 * @template Elem Element of the node.
 */
export interface IHashNode<Elem> {
  /**
   * Element of the node.
   */
  readonly elem: Elem;
  /**
   * Hash of the element's key.
   */
  readonly hash: number;
  /**
   * Preceding node of the bucket, or its last node when this is the first;
   * `null` while no bucket holds the node.
   */
  prev: IHashNode<Elem> | null;
  /**
   * Following node of the bucket, or `null` when this is the last.
   */
  next: IHashNode<Elem> | null;
}
