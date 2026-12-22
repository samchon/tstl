//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================

/**
 * Element that records its place in the index of its container.
 *
 * The index reads the record instead of searching for the element. The
 * iterators of the tree and hash containers are such elements.
 *
 * @template Place Part of the index that holds the element: a tree node or a
 * node of a hash bucket.
 */
export interface IPlaced<Place> {
  /**
   * Place of the element; `undefined` while no index holds the element.
   */
  place_?: Place;
}
