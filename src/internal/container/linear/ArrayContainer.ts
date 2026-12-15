//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { Container } from "../../../base/container/Container";
import { IContainer } from "../../../base/container/IContainer";
import { RangeError } from "../../../exception/RangeError";
import { IForwardIterator } from "../../../iterator/IForwardIterator";
import { ErrorGenerator } from "../../exception/ErrorGenerator";
import { ArrayIteratorBase } from "../../iterator/ArrayIteratorBase";
import { ArrayReverseIteratorBase } from "../../iterator/ArrayReverseIteratorBase";
import { Repeater } from "../../iterator/disposable/Repeater";
import { ILinearContainerBase } from "./ILinearContainerBase";
import { _Assign_arguments } from "./_Assign_arguments";
import { _Is_repeating } from "./_Is_repeating";

/**
 * Base class for sequences addressed by index and random-access iterator.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export abstract class ArrayContainer<
    T extends ElemT,
    SourceT extends IContainer<T, SourceT, IteratorT, ReverseT, ElemT>,
    ArrayT extends ArrayContainer<
      T,
      SourceT,
      ArrayT,
      IteratorT,
      ReverseT,
      ElemT
    >,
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
  >
  extends Container<T, SourceT, IteratorT, ReverseT, ElemT>
  implements ILinearContainerBase<T, SourceT, IteratorT, ReverseT, ElemT>
{
  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * @inheritDoc
   */
  public abstract resize(n: number): void;

  protected abstract source(): SourceT;

  /* =========================================================
        ACCESSORS
            - ITERATORS
            - INDEXES
    ============================================================
        ITERATORS
    --------------------------------------------------------- */
  /**
   * @inheritDoc
   */
  public begin(): IteratorT {
    return this.nth(0);
  }

  /**
   * @inheritDoc
   */
  public end(): IteratorT {
    return this.nth(this.size());
  }

  public abstract nth(index: number): IteratorT;

  /* ---------------------------------------------------------
        INDEXES
    --------------------------------------------------------- */
  /**
   * Read the element at the given zero-based index.
   *
   * @param index Zero-based position.
   * @returns The element at the *index*.
   * @throws {@link OutOfRange} when the *index* is outside `[0, size())`.
   */
  public at(index: number): T {
    this._Check_index(index, "at");
    return this._At(index);
  }
  protected abstract _At(index: number): T;

  /**
   * Read the element at the given index without the bounds check of
   * {@link at}, as dereferencing an iterator does.
   *
   * @param index Zero-based position.
   * @returns The element at the *index*, or what the storage holds there.
   * @internal
   */
  public _Read(index: number): T {
    return this._At(index);
  }

  /**
   * Replace the element at the given zero-based index.
   *
   * @param index Zero-based position.
   * @param val Replacement value.
   * @throws {@link OutOfRange} when the *index* is outside `[0, size())`.
   */
  public set(index: number, val: T): void {
    this._Check_index(index, "set");
    this._Set(index, val);
  }
  protected abstract _Set(index: number, val: T): void;

  /**
   * Reject an index outside `[0, size())`, as `std::vector::at` does.
   *
   * @param index Zero-based position to check.
   * @param method Name of the public method reporting the error.
   * @throws {@link OutOfRange} when the *index* is outside `[0, size())`.
   */
  private _Check_index(index: number, method: string): void {
    if (index < 0)
      throw ErrorGenerator.negative_index(this.source(), method, index);
    else if (index >= this.size())
      throw ErrorGenerator.excessive_index(
        this.source(),
        method,
        index,
        this.size(),
      );
  }

  /**
   * @inheritDoc
   */
  public front(): T;

  /**
   * @inheritDoc
   */
  public front(val: T): void;

  public front(val?: T): T | undefined {
    // UNCHECKED LIKE std::vector::front(): AN EMPTY VECTOR OR DEQUE GIVES undefined
    if (arguments.length === 0) return this._At(0);
    this.set(0, val!);
    return undefined;
  }

  /**
   * @inheritDoc
   */
  public back(): T;

  /**
   * @inheritDoc
   */
  public back(val: T): void;

  public back(val?: T): T | undefined {
    const index: number = this.size() - 1;
    if (arguments.length === 0) return this._At(index);
    this.set(index, val!);
    return undefined;
  }

  /* =========================================================
        ELEMENTS I/O
            - INSERT
            - ERASE
            - SWAP
    ============================================================
        INSERT
    --------------------------------------------------------- */
  /**
   * @inheritDoc
   */
  public abstract push_back(val: T): void;

  /**
   * @inheritDoc
   */
  public insert(pos: IteratorT, val: T): IteratorT;

  /**
   * @inheritDoc
   */
  public insert(pos: IteratorT, n: number, val: T): IteratorT;

  /**
   * @inheritDoc
   */
  public insert<
    InputIterator extends Readonly<IForwardIterator<T, InputIterator>>,
  >(pos: IteratorT, first: InputIterator, last: InputIterator): IteratorT;

  public insert(
    pos: IteratorT,
    ...args: [val: T] | _Assign_arguments<T>
  ): IteratorT {
    // VALIDATION
    if (!this._Owns(pos))
      throw ErrorGenerator.not_my_iterator(this.source(), "insert");
    else if (pos.index() < 0)
      throw ErrorGenerator.negative_iterator(
        this.source(),
        "insert",
        pos.index(),
      );
    else if (pos.index() > this.size()) pos = this.end();

    // BRANCHES
    if (args.length === 1)
      return this._Insert_by_repeating_val(pos, 1, args[0]);
    else return this._Insert_by_arguments(pos, args);
  }

  /**
   * Replace the contents by the arguments of an `assign()` overload.
   *
   * @internal
   */
  protected _Assign_by_arguments(args: _Assign_arguments<T>): void {
    this.clear();
    this._Insert_by_arguments(this.end(), args);
  }

  /**
   * Insert by the arguments of an `assign()` overload.
   *
   * @internal
   */
  protected _Insert_by_arguments(
    pos: IteratorT,
    args: _Assign_arguments<T>,
  ): IteratorT {
    return _Is_repeating(args)
      ? this._Insert_by_repeating_val(pos, args[0], args[1])
      : this._Insert_by_range(pos, args[0], args[1]);
  }

  protected _Insert_by_repeating_val(
    position: IteratorT,
    n: number,
    val: T,
  ): IteratorT {
    const first: Repeater<T> = new Repeater(0, val);
    const last: Repeater<T> = new Repeater(n);

    return this._Insert_by_range(position, first, last);
  }

  protected abstract _Insert_by_range<
    InputIterator extends Readonly<IForwardIterator<T, InputIterator>>,
  >(pos: IteratorT, first: InputIterator, last: InputIterator): IteratorT;

  /* ---------------------------------------------------------
        ERASE
    --------------------------------------------------------- */
  /**
   * @inheritDoc
   */
  public pop_back(): void {
    if (this.empty()) throw ErrorGenerator.empty(this.source(), "pop_back");

    this._Pop_back();
  }
  protected abstract _Pop_back(): void;

  /**
   * @inheritDoc
   */
  public erase(it: IteratorT): IteratorT;

  /**
   * @inheritDoc
   */
  public erase(first: IteratorT, last: IteratorT): IteratorT;

  public erase(first: IteratorT, last: IteratorT = first.next()): IteratorT {
    // VALIDATION
    if (!this._Owns(first) || !this._Owns(last))
      throw ErrorGenerator.not_my_iterator(this.source(), "erase");
    else if (first.index() < 0)
      throw ErrorGenerator.negative_iterator(
        this.source(),
        "erase",
        first.index(),
      );
    else if (first.index() > last.index())
      throw new RangeError(
        `Error on ${ErrorGenerator.get_class_name(
          this.source(),
        )}.erase(): first iterator has greater index than last -> (first = ${first.index()}, last = ${last.index()}).`,
      );

    // ADJUSTMENT
    if (first.index() >= this.size()) return this.end();

    // ERASE ELEMENTS
    return this._Erase_by_range(first, last);
  }

  protected abstract _Erase_by_range(
    first: IteratorT,
    last: IteratorT,
  ): IteratorT;

  /**
   * Test whether `it` points into this container.
   *
   * @internal
   */
  private _Owns(it: IteratorT): boolean {
    const array: ArrayContainer<
      T,
      SourceT,
      ArrayT,
      IteratorT,
      ReverseT,
      ElemT
    > = this;
    return it._Get_array() === array;
  }
}
