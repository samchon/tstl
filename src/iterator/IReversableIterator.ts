//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IBidirectionalIterator } from "./IBidirectionalIterator";
import { IReverseIterator } from "./IReverseIterator";

/**
 * Bidirectional iterator that creates its reverse iterator.
 *
 * @template IteratorT Implementing iterator type.
 * @template ReverseT Reverse iterator type that `reverse()` returns.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface IReversableIterator<
  T,
  IteratorT extends IReversableIterator<T, IteratorT, ReverseT>,
  ReverseT extends IReverseIterator<T, IteratorT, ReverseT>,
> extends IBidirectionalIterator<T, IteratorT> {
  /**
   * Create the reverse iterator whose base is this iterator.
   *
   * The reverse iterator designates the element before this iterator.
   */
  reverse(): ReverseT;
}
