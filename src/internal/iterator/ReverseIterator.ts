//================================================================

/**
 * @packageDocumentation
 * @module std.base
 */
//================================================================
import { IContainer } from "../../base/container/IContainer";

/**
 * Base class of the reverse iterators.
 *
 * A reverse iterator holds its base iterator and designates the element before
 * it, as `std::reverse_iterator` does. An element inserted just before the base
 * is therefore the next one it designates, and it stays valid when the element
 * it designates is erased from a list, a tree or a hash container.
 *
 * @template Source Container type that `source()` returns.
 * @template Base Iterator type that the reverse iterator adapts.
 * @template This Derived reverse iterator type.
 * @template PElem Supertype of `T` that the source container's insertion
 * accepts.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export abstract class ReverseIterator<
  T extends PElem,
  Source extends IContainer<T, Source, Base, This, PElem>,
  Base extends IContainer.Iterator<T, Source, Base, This, PElem>,
  This extends ReverseIterator<T, Source, Base, This, PElem>,
  PElem = T,
> implements IContainer.ReverseIterator<T, Source, Base, This, PElem> {
  /**
   * Base iterator, which follows the designated element.
   */
  protected base_: Base;

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create the reverse iterator whose base is `base`.
   *
   * @param base Iterator following the element to designate.
   */
  public constructor(base: Base) {
    this.base_ = base;
  }

  // CREATE A NEW OBJECT WITH SAME (DERIVED) TYPE
  /**
   * Create a reverse iterator of the derived type from a base iterator.
   *
   * @param base Base iterator, which follows the element to designate.
   * @returns A reverse iterator whose base is `base`.
   */
  protected abstract _Create_neighbor(base: Base): This;

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get the container that this iterator traverses.
   */
  public source(): Source {
    return this.base_.source();
  }

  /**
   * Get the base iterator, which follows the designated element.
   */
  public base(): Base {
    return this.base_;
  }

  /**
   * Get the designated element.
   *
   * @throws {@link OutOfRange} when this iterator is `rend()`.
   */
  public get value(): T {
    return this.base_.prev().value;
  }

  /* ---------------------------------------------------------
        MOVERS
    --------------------------------------------------------- */
  /**
   * Get the reverse iterator one position back in the reverse order.
   *
   * @returns A reverse iterator to the element following the designated one.
   */
  public prev(): This {
    return this._Create_neighbor(this.base_.next());
  }

  /**
   * Get the reverse iterator one position forward in the reverse order.
   *
   * @returns A reverse iterator to the element preceding the designated one.
   */
  public next(): This {
    return this._Create_neighbor(this.base_.prev());
  }

  /* ---------------------------------------------------------
        COMPARES
    --------------------------------------------------------- */
  /**
   * Test whether two reverse iterators designate the same position.
   *
   * @param obj Reverse iterator to compare with.
   */
  public equals(obj: This): boolean {
    return this.base_.equals(obj.base_);
  }
}
