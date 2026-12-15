//================================================================

/**
 * @packageDocumentation
 * @module std.base
 */
//================================================================
import { ForOfAdaptor } from "../../internal/iterator/disposable/ForOfAdaptor";
import { IForwardIterator } from "../../iterator/IForwardIterator";
import { IContainer } from "./IContainer";

/**
 * Base class of the containers with reversible iterators.
 *
 * @template SourceT Derived container type, which its iterators report as their
 * source.
 * @template PElem Supertype of `T` that insertion and assignment accept.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export abstract class Container<
  T extends PElem,
  SourceT extends Container<T, SourceT, IteratorT, ReverseT, PElem>,
  IteratorT extends IContainer.Iterator<T, SourceT, IteratorT, ReverseT, PElem>,
  ReverseT extends IContainer.ReverseIterator<
    T,
    SourceT,
    IteratorT,
    ReverseT,
    PElem
  >,
  PElem = T,
> implements IContainer<T, SourceT, IteratorT, ReverseT, PElem>
{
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
  public abstract assign<
    InputIterator extends Readonly<IForwardIterator<PElem, InputIterator>>,
  >(first: InputIterator, last: InputIterator): void;

  /**
   * Erase every element.
   *
   * Invalidates the iterators to the erased elements.
   */
  public abstract clear(): void;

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
  public abstract size(): number;

  /**
   * Test whether the container has no elements.
   */
  public empty(): boolean {
    return this.size() === 0;
  }

  /* ---------------------------------------------------------
        ITERATORS
    --------------------------------------------------------- */
  /**
   * Get the iterator to the first element.
   *
   * @returns An iterator to the first element, or `end()` when the container
   * is empty.
   */
  public abstract begin(): IteratorT;

  /**
   * Get the past-the-end iterator.
   */
  public abstract end(): IteratorT;

  /**
   * Get the reverse iterator to the last element.
   *
   * @returns A reverse iterator to the last element, or `rend()` when the
   * container is empty.
   */
  public rbegin(): ReverseT {
    return this.end().reverse();
  }

  /**
   * Get the reverse past-the-end iterator, whose base is `begin()`.
   */
  public rend(): ReverseT {
    return this.begin().reverse();
  }

  /**
   * Get a native iterator over the elements, for `for...of`.
   *
   * @returns An iterator yielding the elements in traversal order.
   */
  public [Symbol.iterator](): IterableIterator<T> {
    return new ForOfAdaptor(this.begin(), this.end());
  }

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
  public abstract push(...items: PElem[]): number;

  /**
   * Erase the element at `pos`.
   *
   * Invalidates the iterators to the erased element.
   *
   * @param pos Iterator to the element to erase.
   * @returns An iterator to the element that followed the erased one, or
   * `end()` when the erased element was the last.
   */
  public abstract erase(pos: IteratorT): IteratorT;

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
  public abstract erase(first: IteratorT, last: IteratorT): IteratorT;

  /* ---------------------------------------------------------------
        UTILITIES
    --------------------------------------------------------------- */
  /**
   * Exchange the elements of this container and `obj`.
   *
   * @param obj Container to exchange the elements with.
   */
  public abstract swap(obj: SourceT): void;

  /**
   * Copy the elements into a new array in traversal order.
   */
  public toJSON(): Array<T> {
    const ret: Array<T> = [];
    for (const elem of this) ret.push(elem);

    return ret;
  }
}
