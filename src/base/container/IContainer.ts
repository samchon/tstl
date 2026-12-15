//================================================================

/**
 * @packageDocumentation
 * @module std.base
 */
//================================================================
import { IEmpty } from "../../internal/container/partial/IEmpty";
import { IPush } from "../../internal/container/partial/IPush";
import { ISize } from "../../internal/container/partial/ISize";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { IReversableIterator } from "../../iterator/IReversableIterator";
import { IReverseIterator } from "../../iterator/IReverseIterator";
import { IBidirectionalContainer } from "../../ranges/container/IBidirectionalContainer";

/**
 * Common interface of the containers with reversible iterators.
 *
 * @template SourceT Implementing container type, which its iterators report as
 * their source.
 * @template PElem Supertype of `T` that insertion and assignment accept.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface IContainer<
  T extends PElem,
  SourceT extends IContainer<T, SourceT, IteratorT, ReverseT, PElem>,
  IteratorT extends IContainer.Iterator<T, SourceT, IteratorT, ReverseT, PElem>,
  ReverseT extends IContainer.ReverseIterator<
    T,
    SourceT,
    IteratorT,
    ReverseT,
    PElem
  >,
  PElem = T,
> extends IBidirectionalContainer<
      IContainer.Iterator<T, SourceT, IteratorT, ReverseT, PElem>,
      ReverseT
    >,
    Iterable<T>,
    IEmpty,
    ISize,
    IPush<PElem> {
  /* ---------------------------------------------------------
        ASSIGN & CLEAR
    --------------------------------------------------------- */
  /**
   * Replace the elements with those of the range `[first, last)`.
   *
   * Invalidates the iterators to the replaced elements.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  assign<
    InputIterator extends Readonly<IForwardIterator<PElem, InputIterator>>,
  >(
    first: InputIterator,
    last: InputIterator,
  ): void;

  /**
   * Erase every element.
   *
   * Invalidates the iterators to the erased elements.
   */
  clear(): void;

  /* =========================================================
        ACCESSORS
            - SIZE
            - ITERATORS
    ============================================================
        SIZE
    --------------------------------------------------------- */
  /**
   * Get the number of elements.
   */
  size(): number;

  /**
   * Test whether the container has no elements.
   */
  empty(): boolean;

  /* ---------------------------------------------------------
        ITERATORS
    --------------------------------------------------------- */
  /**
   * Get the iterator to the first element.
   *
   * @returns An iterator to the first element, or `end()` when the container
   * is empty.
   */
  begin(): IteratorT;

  /**
   * Get the past-the-end iterator.
   */
  end(): IteratorT;

  /**
   * Get the reverse iterator to the last element.
   *
   * @returns A reverse iterator to the last element, or `rend()` when the
   * container is empty.
   */
  rbegin(): ReverseT;

  /**
   * Get the reverse past-the-end iterator, whose base is `begin()`.
   */
  rend(): ReverseT;

  /**
   * Get a native iterator over the elements, for `for...of`.
   *
   * @returns An iterator yielding the elements in traversal order.
   */
  [Symbol.iterator](): IterableIterator<T>;

  /* ---------------------------------------------------------
        ELEMENTS I/O
    --------------------------------------------------------- */
  /**
   * Insert the elements in argument order.
   *
   * A sequence appends them at the back, and an associative container inserts
   * each at the position of its key. C++ containers have no `push`: TSTL adds
   * it after `Array.prototype.push`.
   *
   * @param items Elements to insert.
   * @returns The number of elements after the insertion.
   */
  push(...items: PElem[]): number;

  /**
   * Erase the element at `pos`.
   *
   * Invalidates the iterators to the erased element.
   *
   * @param pos Iterator to the element to erase.
   * @returns An iterator to the element that followed the erased one, or
   * `end()` when the erased element was the last.
   */
  erase(pos: IteratorT): IteratorT;

  /**
   * Erase the elements in `[first, last)`.
   *
   * Invalidates the iterators to the erased elements.
   *
   * @param first Start of the range.
   * @param last End of the range.
   * @returns An iterator to the element that followed the erased range, or
   * `end()` when the range reached the last element.
   */
  erase(first: IteratorT, last: IteratorT): IteratorT;

  /* ---------------------------------------------------------------
        UTILITIES
    --------------------------------------------------------------- */
  /**
   * Exchange the elements of this container and `obj`.
   *
   * @param obj Container to exchange the elements with.
   */
  swap(obj: SourceT): void;

  /**
   * Get the elements as an array in traversal order.
   */
  toJSON(): Array<T>;
}

/**
 * Iterator interfaces of {@link IContainer}.
 */
export namespace IContainer {
  /**
   * Bidirectional iterator of an {@link IContainer}.
   *
   * @template Elem Supertype of `T` that the source container's insertion
   * accepts.
   *
   * @author Jeongho Nam - https://github.com/samchon
   */
  export interface Iterator<
    T extends Elem,
    SourceT extends IContainer<T, SourceT, IteratorT, ReverseIteratorT, Elem>,
    IteratorT extends Iterator<T, SourceT, IteratorT, ReverseIteratorT, Elem>,
    ReverseIteratorT extends ReverseIterator<
      T,
      SourceT,
      IteratorT,
      ReverseIteratorT,
      Elem
    >,
    Elem = T,
  > extends Readonly<IReversableIterator<T, IteratorT, ReverseIteratorT>> {
    /**
     * Get the container that this iterator traverses.
     */
    source(): SourceT;

    /**
     * Create the reverse iterator whose base is this iterator.
     *
     * @returns A reverse iterator to the element preceding this position.
     */
    reverse(): ReverseIteratorT;
  }

  /**
   * Reverse iterator of an {@link IContainer}.
   *
   * @template Elem Supertype of `T` that the source container's insertion
   * accepts.
   *
   * @author Jeongho Nam - https://github.com/samchon
   */
  export interface ReverseIterator<
    T extends Elem,
    Source extends IContainer<T, Source, IteratorT, ReverseT, Elem>,
    IteratorT extends Iterator<T, Source, IteratorT, ReverseT, Elem>,
    ReverseT extends ReverseIterator<T, Source, IteratorT, ReverseT, Elem>,
    Elem = T,
  > extends Readonly<IReverseIterator<T, IteratorT, ReverseT>> {
    /**
     * Get the container that this iterator traverses.
     */
    source(): Source;
  }
}
