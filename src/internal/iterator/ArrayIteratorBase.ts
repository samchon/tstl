//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IContainer } from "../../base/container/IContainer";
import { equal_to } from "../../functional/equal_to";
import { IRandomAccessIterator } from "../../iterator/IRandomAccessIterator";
import { ArrayContainer } from "../container/linear/ArrayContainer";
import { ArrayReverseIteratorBase } from "./ArrayReverseIteratorBase";

/**
 * Base class of the iterators of the indexed containers.
 *
 * It holds its container and an index, so no mutation invalidates it:
 * afterward, it designates the element at its index, or lies at or past the
 * end.
 *
 * It defines no `less()`, so {@link less} orders iterators by their
 * {@link get_uid} identifiers, where C++ orders random-access iterators by
 * position. It defines no `hashCode()` either, so {@link hash} hashes iterators
 * by identity, and two that `equals()` finds equal can hash differently.
 *
 * @template SourceT Container type that `source()` returns.
 * @template ArrayT Container type that the iterator indexes into.
 * @template ElemT Supertype of `T` that the source container's insertion
 * accepts.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export abstract class ArrayIteratorBase<
  T extends ElemT,
  SourceT extends IContainer<T, SourceT, IteratorT, ReverseT, ElemT>,
  ArrayT extends ArrayContainer<T, SourceT, ArrayT, IteratorT, ReverseT, ElemT>,
  IteratorT extends ArrayIteratorBase<
    T,
    SourceT,
    ArrayT,
    IteratorT,
    ReverseT,
    ElemT
  >,
  ReverseT extends ArrayReverseIteratorBase<
    T,
    SourceT,
    ArrayT,
    IteratorT,
    ReverseT,
    ElemT
  >,
  ElemT,
> implements
    IContainer.Iterator<T, SourceT, IteratorT, ReverseT, ElemT>,
    IRandomAccessIterator<T, IteratorT>
{
  /**
   * Container that the iterator indexes into.
   */
  private array_: ArrayT;
  /**
   * Zero-based index of the position.
   */
  private index_: number;

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create an iterator at an index of a container.
   *
   * @param array Container to index into.
   * @param index Zero-based integer index; not checked.
   */
  public constructor(array: ArrayT, index: number) {
    this.array_ = array;
    this.index_ = index;
  }

  /**
   * Create the reverse iterator whose base is this iterator.
   *
   * @returns A reverse iterator to the element preceding this position.
   */
  public abstract reverse(): ReverseT;

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get the container that this iterator traverses.
   */
  public abstract source(): SourceT;

  /**
   * Get the container that this iterator indexes into.
   *
   * @internal
   */
  public _Get_array(): ArrayT {
    return this.array_;
  }

  /**
   * Get the zero-based index of this position.
   */
  public index(): number {
    return this.index_;
  }

  /**
   * Get the element at this position.
   *
   * It reads through `at` of the container, so the index is not checked. For
   * an `index()` outside `[0, size())`, where C++ leaves the read undefined, a
   * {@link Vector} gives `undefined`, a {@link Deque} gives `undefined` or
   * another element, and a {@link VectorBoolean} gives its last element for an
   * `index()` at or past the end.
   *
   * @throws {@link OutOfRange} when the container is a {@link VectorBoolean}
   * and `index()` is negative or the vector is empty.
   */
  public get value(): T {
    return this.array_.at(this.index_);
  }

  /**
   * Replace the element at this position.
   *
   * Unlike the read, the write checks the index, as `set` of the container
   * does. In a flat set or map, the write does not restore the key order, so
   * `val` must keep it. C++ makes the keys of a flat container read-only
   * through its iterators.
   *
   * @param val New value of the element.
   * @throws {@link OutOfRange} when the index is outside `[0, size())`.
   */
  public set value(val: T) {
    this.array_.set(this.index_, val);
  }

  /* ---------------------------------------------------------
        MOVERS
    --------------------------------------------------------- */
  /**
   * Get the iterator one position back.
   *
   * @returns An iterator at index `index() - 1`, which is not checked.
   */
  public prev(): IteratorT {
    return this.advance(-1);
  }

  /**
   * Get the iterator one position forward.
   *
   * @returns An iterator at index `index() + 1`, which is not checked.
   */
  public next(): IteratorT {
    return this.advance(1);
  }

  /**
   * Get the iterator `n` positions away.
   *
   * @param n Signed integer offset; a negative one moves back.
   * @returns An iterator at index `index() + n`, which is not checked.
   */
  public advance(n: number): IteratorT {
    return this.array_.nth(this.index_ + n);
  }

  /* ---------------------------------------------------------
        COMPARES
    --------------------------------------------------------- */
  /**
   * Test whether two iterators designate the same position.
   *
   * They do when their containers are equal by {@link equal_to} and their
   * indexes are equal.
   *
   * @param obj Iterator to compare with.
   */
  public equals(obj: IteratorT): boolean {
    return (
      this.index_ === obj.index_ &&
      // THE IDENTITY SETTLES NEARLY EVERY CALL WITHOUT READING THE CONTAINERS
      (this.array_ === obj.array_ || equal_to(this.array_, obj.array_))
    );
  }
}
