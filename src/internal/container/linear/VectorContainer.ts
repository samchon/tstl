//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IContainer } from "../../../base/container/IContainer";
import { IForwardIterator } from "../../../iterator/IForwardIterator";
import { ArrayIteratorBase } from "../../iterator/ArrayIteratorBase";
import { ArrayReverseIteratorBase } from "../../iterator/ArrayReverseIteratorBase";
import { ArrayContainer } from "./ArrayContainer";
import { _Assign_arguments } from "./_Assign_arguments";

export abstract class VectorContainer<
  T,
  SourceT extends IContainer<T, SourceT, IteratorT, ReverseT, T>,
  ArrayT extends VectorContainer<T, SourceT, ArrayT, IteratorT, ReverseT>,
  IteratorT extends ArrayIteratorBase<
    T,
    SourceT,
    ArrayT,
    IteratorT,
    ReverseT,
    T
  >,
  ReverseT extends ArrayReverseIteratorBase<
    T,
    SourceT,
    ArrayT,
    IteratorT,
    ReverseT,
    T
  >,
> extends ArrayContainer<T, SourceT, ArrayT, IteratorT, ReverseT, T> {
  protected data_!: T[];

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty VectorContainer.
   */
  protected constructor() {
    super();
  }

  /**
   * @inheritDoc
   */
  public assign(n: number, val: T): void;
  /**
   * @inheritDoc
   */
  public assign<
    InputIterator extends Readonly<IForwardIterator<T, InputIterator>>,
  >(begin: InputIterator, end: InputIterator): void;

  public assign(...args: _Assign_arguments<T>): void {
    this._Assign_by_arguments(args);
  }

  /**
   * @inheritDoc
   */
  public clear(): void {
    this.data_.splice(0, this.data_.length);
  }

  /**
   * @inheritDoc
   */
  public resize(n: number): void {
    if (n < this.data_.length) this.data_.length = n;
    else while (this.data_.length < n) this.data_.push(undefined!);
  }

  /* =========================================================
        ACCESSORS
    ========================================================= */
  /**
   * @inheritDoc
   */
  public size(): number {
    return this.data_.length;
  }

  protected _At(index: number): T {
    return this.data_[index];
  }

  protected _Set(index: number, val: T): void {
    this.data_[index] = val;
  }

  /**
   * Get the backing array. Mutations to the returned array are visible to the
   * container.
   *
   * @returns The live backing array.
   */
  public data(): Array<T> {
    return this.data_;
  }

  /**
   * @inheritDoc
   */
  public [Symbol.iterator](): IterableIterator<T> {
    return this.data_[Symbol.iterator]();
  }

  /* =========================================================
        ELEMENTS I/O
            - INSERT
            - ERASE
    ============================================================
        INSERT
    --------------------------------------------------------- */
  /**
   * @inheritDoc
   */
  public push(...items: T[]): number {
    return this.data_.push(...items);
  }

  /**
   * @inheritDoc
   */
  public push_back(val: T): void {
    this.data_.push(val);
  }

  protected _Insert_by_range<
    InputIterator extends Readonly<IForwardIterator<T, InputIterator>>,
  >(position: IteratorT, first: InputIterator, last: InputIterator): IteratorT {
    if (position.index() >= this.size()) {
      // WHEN INSERT TO THE LAST
      const prev_size: number = this.size();

      for (; !first.equals(last); first = first.next())
        this.data_.push(first.value);

      return this.nth(prev_size);
    } else {
      //----
      // INSERT TO THE MIDDLE POSITION
      //----
      // CUT RIGHT SIDE
      const spliced_array: T[] = this.data_.splice(position.index());

      // INSERT ELEMENTS
      for (; !first.equals(last); first = first.next())
        this.data_.push(first.value);

      this.data_.push(...spliced_array); // CONCAT THE SPLICEDS

      return position;
    }
  }

  /* ---------------------------------------------------------
        ERASE
    --------------------------------------------------------- */
  protected _Pop_back(): void {
    this.data_.pop();
  }

  protected _Erase_by_range(first: IteratorT, last: IteratorT): IteratorT {
    // ERASE ELEMENTS
    if (last.index() >= this.size()) {
      this.data_.splice(first.index());
      return this.end();
    } else this.data_.splice(first.index(), last.index() - first.index());

    return first;
  }

  /* ---------------------------------------------------------------
        UTILITIES
    --------------------------------------------------------------- */
  /**
   * @inheritDoc
   */
  public equals(obj: SourceT): boolean {
    // ONLY A VECTOR IS ITS OWN SOURCE AND COMPARED, BUT A TYPE PARAMETER
    // CANNOT STATE THAT
    return this.data_ === (obj as SourceT & this).data_;
  }

  /**
   * @inheritDoc
   */
  public swap(obj: SourceT): void {
    // ONLY A VECTOR IS ITS OWN SOURCE AND SWAPPED, AS AN ORDERED CONTAINER
    // SWAPS ITS ELEMENT VECTORS WHOLE, BUT A TYPE PARAMETER CANNOT STATE THAT
    const other: SourceT & this = obj as SourceT & this;
    [this.data_, other.data_] = [other.data_, this.data_];
  }

  /**
   * @inheritDoc
   */
  public toJSON(): Array<T> {
    return this.data_;
  }
}
