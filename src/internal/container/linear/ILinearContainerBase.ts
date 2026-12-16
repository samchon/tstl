//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IContainer } from "../../../base/container/IContainer";
import { IForwardIterator } from "../../../iterator/IForwardIterator";
import { IPushBack } from "../partial/IPushBack";

/**
 * Members shared by the sequence containers and associative element storage.
 *
 * @template SourceT Container type that the iterators report as their source.
 * @template ElemT Supertype of `T` that assignment from a range and `push`
 * accept.
 */
export interface ILinearContainerBase<
  T extends ElemT,
  SourceT extends IContainer<T, SourceT, IteratorT, ReverseT, T>,
  IteratorT extends IContainer.Iterator<T, SourceT, IteratorT, ReverseT, T>,
  ReverseT extends IContainer.ReverseIterator<
    T,
    SourceT,
    IteratorT,
    ReverseT,
    T
  >,
  ElemT = T,
> extends IContainer<T, SourceT, IteratorT, ReverseT, ElemT>,
    IPushBack<T> {
  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Replace the elements with `n` copies of `val`.
   *
   * Invalidates the iterators to the replaced elements.
   *
   * @param n Number of elements; a non-negative integer.
   * @param val Value of each element.
   */
  assign(n: number, val: T): void;

  /**
   * Replace the elements with those of the range `[first, last)`.
   *
   * Invalidates the iterators to the replaced elements.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  assign<InputIterator extends Readonly<IForwardIterator<T, InputIterator>>>(
    first: InputIterator,
    last: InputIterator,
  ): void;

  /**
   * Change the number of elements to `n`.
   *
   * Shrinking erases elements from the back.
   *
   * @param n New number of elements; a non-negative integer.
   */
  resize(n: number): void;

  /* ---------------------------------------------------------
        ELEMENTS I/O
    --------------------------------------------------------- */
  /**
   * Append an element at the back.
   *
   * @param val Element to append.
   */
  push_back(val: T): void;

  /**
   * Erase the last element.
   *
   * The container must be nonempty. Invalidates the iterators to the erased
   * element.
   */
  pop_back(): void;

  /**
   * Insert an element before `pos`.
   *
   * @param pos Position to insert before.
   * @param val Element to insert.
   * @returns An iterator to the inserted element.
   */
  insert(pos: IteratorT, val: T): IteratorT;

  /**
   * Insert `n` copies of `val` before `pos`.
   *
   * @param pos Position to insert before.
   * @param n Number of copies; a non-negative integer.
   * @param val Element to insert.
   * @returns An iterator to the first inserted element, or to the insertion
   * position when `n` is 0.
   */
  insert(pos: IteratorT, n: number, val: T): IteratorT;

  /**
   * Insert the elements of `[first, last)` before `pos`.
   *
   * @param pos Position to insert before.
   * @param first Start of the range.
   * @param last End of the range.
   * @returns An iterator to the first inserted element, or to the insertion
   * position when the range is empty.
   */
  insert<InputIterator extends Readonly<IForwardIterator<T, InputIterator>>>(
    pos: IteratorT,
    first: InputIterator,
    last: InputIterator,
  ): IteratorT;
}
