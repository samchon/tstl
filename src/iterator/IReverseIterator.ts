//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IBidirectionalIterator } from "./IBidirectionalIterator";
import { IReversableIterator } from "./IReversableIterator";

/**
 * Iterator that traverses a range backward through a base iterator.
 *
 * Corresponds to C++ `std::reverse_iterator`: it designates the element
 * before its base.
 *
 * @template Base Type of the base iterator.
 * @template This Implementing reverse iterator type.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface IReverseIterator<
  T,
  Base extends IReversableIterator<T, Base, This>,
  This extends IReverseIterator<T, Base, This>,
> extends IBidirectionalIterator<T, This> {
  /**
   * Get the base iterator.
   *
   * It designates the position after the element that this reverse iterator
   * designates.
   */
  base(): Base;
}
