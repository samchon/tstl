//================================================================

/**
 * @packageDocumentation
 * @module std.base
 */
//================================================================
import { ILinearContainerBase } from "../../internal/container/linear/ILinearContainerBase";
import { IFront } from "../../internal/container/partial/IFront";
import { IPushBack } from "../../internal/container/partial/IPushBack";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { IContainer } from "./IContainer";

/**
 * Sequence container with positional insertion and resizing.
 *
 * @template SourceT Container type that the iterators report as their source.
 * @template PElem Supertype of `T` that `push` accepts.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface ILinearContainer<
  T extends PElem,
  SourceT extends ILinearContainer<T, SourceT, IteratorT, ReverseT, T>,
  IteratorT extends ILinearContainer.Iterator<
    T,
    SourceT,
    IteratorT,
    ReverseT,
    T
  >,
  ReverseT extends ILinearContainer.ReverseIterator<
    T,
    SourceT,
    IteratorT,
    ReverseT,
    T
  >,
  PElem = T,
> extends ILinearContainerBase<T, SourceT, IteratorT, ReverseT, PElem>,
    IFront<T>,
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
   * Shrinking erases elements from the back. Growing appends `undefined`,
   * where C++ appends value-initialized elements. A {@link Vector} appends
   * holes of its native array instead, which read as `undefined`, and a
   * {@link VectorBoolean} appends `false`, as C++ does.
   *
   * @param n New number of elements; a non-negative integer.
   */
  resize(n: number): void;

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get the last element.
   *
   * The container must be nonempty.
   */
  back(): T;

  /**
   * Replace the last element.
   *
   * The container must be nonempty.
   *
   * @param val New value of the last element.
   */
  back(val: T): void;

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

/**
 * Iterator types of {@link ILinearContainer}.
 */
export namespace ILinearContainer {
  /**
   * Iterator of an {@link ILinearContainer}.
   *
   * @template ElemT Supertype of `T` that the source container's `push`
   * accepts.
   *
   * @author Jeongho Nam <http://samchon.org>
   */
  export type Iterator<
    T extends ElemT,
    SourceT extends ILinearContainer<T, SourceT, IteratorT, ReverseT, T>,
    IteratorT extends ILinearContainer.Iterator<
      T,
      SourceT,
      IteratorT,
      ReverseT,
      T
    >,
    ReverseT extends ILinearContainer.ReverseIterator<
      T,
      SourceT,
      IteratorT,
      ReverseT,
      T
    >,
    ElemT = T,
  > = IContainer.Iterator<T, SourceT, IteratorT, ReverseT, ElemT>;

  /**
   * Reverse iterator of an {@link ILinearContainer}.
   *
   * @template ElemT Supertype of `T` that the source container's `push`
   * accepts.
   *
   * @author Jeongho Nam <http://samchon.org>
   */
  export type ReverseIterator<
    T extends ElemT,
    SourceT extends ILinearContainer<T, SourceT, IteratorT, ReverseT, T>,
    IteratorT extends ILinearContainer.Iterator<
      T,
      SourceT,
      IteratorT,
      ReverseT,
      T
    >,
    ReverseT extends ILinearContainer.ReverseIterator<
      T,
      SourceT,
      IteratorT,
      ReverseT,
      T
    >,
    ElemT = T,
  > = IContainer.ReverseIterator<T, SourceT, IteratorT, ReverseT, ElemT>;
}
