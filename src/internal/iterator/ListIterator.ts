//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IContainer } from "../../base/container/IContainer";
import { ErrorGenerator } from "../exception/ErrorGenerator";
import { ReverseIterator } from "./ReverseIterator";

/**
 * Base class of the iterators of the doubly linked lists.
 *
 * Each iterator is a node of the list, so it stays valid until its element is
 * erased.
 *
 * @template SourceT Container type that `source()` returns.
 * @template Elem Supertype of `T` that the source container's insertion
 * accepts.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export abstract class ListIterator<
  T extends Elem,
  SourceT extends IContainer<T, SourceT, IteratorT, ReverseIteratorT, Elem>,
  IteratorT extends ListIterator<T, SourceT, IteratorT, ReverseIteratorT, Elem>,
  ReverseIteratorT extends ReverseIterator<
    T,
    SourceT,
    IteratorT,
    ReverseIteratorT,
    Elem
  >,
  Elem,
> implements
    Readonly<
      IContainer.Iterator<T, SourceT, IteratorT, ReverseIteratorT, Elem>
    >
{
  /**
   * Preceding node.
   */
  private prev_: IteratorT;
  /**
   * Following node.
   */
  private next_: IteratorT;
  /**
   * Element of the node; `undefined` in the sentinel node.
   */
  protected value_: T;

  /**
   * Whether `erase` or `clear` removed this node from its list.
   *
   * @internal
   */
  public erased_?: boolean;
  /**
   * Iterator that this one points through, when this is a bucket iterator of a
   * hash container.
   *
   * @internal
   */
  public element_?: IteratorT;

  /* ---------------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------------- */
  /**
   * Create a node between two nodes, without linking the neighbors to it.
   *
   * @param prev Preceding node.
   * @param next Following node.
   * @param value Element of the node.
   */
  protected constructor(prev: IteratorT, next: IteratorT, value: T) {
    this.prev_ = prev;
    this.next_ = next;
    this.value_ = value;
  }

  /**
   * Create the reverse iterator whose base is this iterator.
   *
   * @returns A reverse iterator to the element preceding this position.
   */
  public abstract reverse(): ReverseIteratorT;

  /**
   * Set the preceding node of a node.
   *
   * @param it Node to change.
   * @param prev New preceding node.
   * @internal
   */
  public static _Set_prev<
    T extends Elem,
    SourceT extends IContainer<T, SourceT, IteratorT, ReverseIteratorT, Elem>,
    IteratorT extends ListIterator<
      T,
      SourceT,
      IteratorT,
      ReverseIteratorT,
      Elem
    >,
    ReverseIteratorT extends ReverseIterator<
      T,
      SourceT,
      IteratorT,
      ReverseIteratorT,
      Elem
    >,
    Elem,
  >(it: IteratorT, prev: IteratorT): void {
    it.prev_ = prev;
  }

  /**
   * Set the following node of a node.
   *
   * @param it Node to change.
   * @param next New following node.
   * @internal
   */
  public static _Set_next<
    T extends Elem,
    SourceT extends IContainer<T, SourceT, IteratorT, ReverseIteratorT, Elem>,
    IteratorT extends ListIterator<
      T,
      SourceT,
      IteratorT,
      ReverseIteratorT,
      Elem
    >,
    ReverseIteratorT extends ReverseIterator<
      T,
      SourceT,
      IteratorT,
      ReverseIteratorT,
      Elem
    >,
    Elem,
  >(it: IteratorT, next: IteratorT): void {
    it.next_ = next;
  }

  /* ---------------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------------- */
  /**
   * Get the container that this iterator traverses.
   */
  public abstract source(): SourceT;

  /**
   * Get the iterator to the preceding element.
   *
   * @returns The preceding node, which is `end()` when this is the first
   * element.
   */
  public prev(): IteratorT {
    return this.prev_;
  }

  /**
   * Get the iterator to the following element.
   *
   * @returns The following node, which is `end()` when this is the last
   * element.
   */
  public next(): IteratorT {
    return this.next_;
  }

  /**
   * Get the element of this node.
   *
   * C++ leaves dereferencing `end()` undefined.
   *
   * @throws {@link OutOfRange} when this iterator is `end()`.
   */
  public get value(): T {
    this._Try_value();
    return this.value_;
  }

  /**
   * Throw when this iterator is `end()`, whose node has no element.
   *
   * @throws {@link OutOfRange} when this iterator is `end()`.
   */
  protected _Try_value(): void {
    if (this.value_ === undefined && this.equals(this.source().end()))
      throw ErrorGenerator.iterator_end_value(this.source());
  }

  /* ---------------------------------------------------------------
        COMPARISON
    --------------------------------------------------------------- */
  /**
   * Test whether two iterators are the same node.
   *
   * This iterator also equals a bucket iterator of a hash container to its
   * element.
   *
   * @param obj Iterator to compare with.
   */
  public equals(obj: IteratorT): boolean {
    const iterator: ListIterator<
      T,
      SourceT,
      IteratorT,
      ReverseIteratorT,
      Elem
    > = this;
    // begin(n) OF AN EMPTY BUCKET IS undefined, WHICH EQUALS NO ITERATOR
    return iterator === obj || obj?.element_ === iterator;
  }
}
