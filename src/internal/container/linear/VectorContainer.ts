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
import { MAX_CALL_ARGUMENTS } from "../MAX_CALL_ARGUMENTS";
import { ArrayContainer } from "./ArrayContainer";

/**
 * Base class of the sequence containers stored in a native array.
 *
 * @template SourceT Container type that the iterators report as their source.
 * @template ArrayT Derived container type, which the iterators index into.
 */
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
  /**
   * Native array that stores the elements in order.
   */
  protected data_!: T[];

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create a container without storage.
   *
   * The derived constructor assigns `data_`.
   */
  protected constructor() {
    super();
  }

  /**
   * Replace the elements with `n` copies of `val`.
   *
   * Iterators keep their indexes, so each then designates the new element at
   * its index, or lies at or past the end.
   *
   * @param n Number of elements; a non-negative integer.
   * @param val Value of each element.
   */
  public assign(n: number, val: T): void;
  /**
   * Replace the elements with those of the range `[begin, end)`.
   *
   * Iterators keep their indexes, so each then designates the new element at
   * its index, or lies at or past the end.
   *
   * As in C++, the range must not lie in this container: every element then
   * becomes `undefined`.
   *
   * @param begin Start of the range.
   * @param end End of the range.
   */
  public assign<
    InputIterator extends Readonly<IForwardIterator<T, InputIterator>>,
  >(begin: InputIterator, end: InputIterator): void;

  public assign(first: any, second: any): void {
    this.clear();
    this.insert(this.end(), first, second);
  }

  /**
   * Erase every element.
   *
   * Iterators keep their indexes, so each then lies at or past the end.
   */
  public clear(): void {
    this.data_.length = 0;
  }

  /**
   * Change the number of elements to `n`.
   *
   * It sets the `length` of the native array. Shrinking erases elements from
   * the back. Growing appends holes, where C++ appends value-initialized
   * elements: they read as `undefined`, but `Object.keys` and `forEach` of the
   * native array skip them. An `n` that is negative or not an integer throws a
   * native `RangeError`. Iterators keep their indexes.
   *
   * @param n New number of elements; a non-negative integer.
   */
  public resize(n: number): void {
    this.data_.length = n;
  }

  /* =========================================================
        ACCESSORS
    ========================================================= */
  /**
   * Get the number of elements.
   */
  public size(): number {
    return this.data_.length;
  }

  /**
   * Read the element at an index without checking the index.
   *
   * @param index Zero-based index.
   * @returns The element at `index`, or `undefined` outside `[0, size())`.
   */
  protected _At(index: number): T {
    return this.data_[index];
  }

  /**
   * Write the element at an index without checking the index.
   *
   * @param index Zero-based index in `[0, size())`.
   * @param val New value of the element.
   */
  protected _Set(index: number, val: T): void {
    this.data_[index] = val;
  }

  /**
   * Get the native array that stores the elements.
   *
   * Mutating the array mutates the container.
   */
  public data(): Array<T> {
    return this.data_;
  }

  /**
   * Get a native iterator over the elements, for `for...of`.
   *
   * @returns The iterator of the native array, yielding the elements in order.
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
   * Append the elements in argument order.
   *
   * C++ containers have no `push`: TSTL adds it after `Array.prototype.push`.
   * Takes amortized constant time per element. An iterator equal to `end()`
   * before the call designates the first appended element afterward.
   *
   * @param items Elements to append.
   * @returns The number of elements after the insertion.
   */
  public push(...items: T[]): number {
    return this.data_.push(...items);
  }

  /**
   * Append an element at the back.
   *
   * Takes amortized constant time. An iterator equal to `end()` before the
   * call designates the new element afterward.
   *
   * @param val Element to append.
   */
  public push_back(val: T): void {
    this.data_.push(val);
  }

  /**
   * Insert the elements of `[first, last)` before `position`.
   *
   * At the end, it appends each element as it reads it, so a throw from the
   * range keeps the elements appended before the throw. Before the end, it
   * reads the whole range first, so a throw from the range leaves the
   * container unchanged; it then moves the elements from `position` back and
   * copies the range into the gap. Takes time linear in the length of the
   * range plus the number of elements from `position` to the end.
   *
   * @param position Position to insert before, in `[begin(), end()]`.
   * @param first Start of the range.
   * @param last End of the range.
   * @returns An iterator to the first inserted element, or `position` when the
   * range is empty.
   */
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
      // READ THE RANGE BEFORE CHANGING ANY ELEMENT
      const items: T[] = [];
      for (; !first.equals(last); first = first.next()) items.push(first.value);

      const index: number = position.index();
      if (items.length <= MAX_CALL_ARGUMENTS) {
        this.data_.splice(index, 0, ...items);
        return position;
      }

      // GROW BY THE RANGE, MOVE THE TAIL BACK AND FILL THE GAP, ELEMENT BY
      // ELEMENT: SO MANY CALL ARGUMENTS WOULD OVERFLOW THE STACK
      const size: number = this.data_.length;
      for (const item of items) this.data_.push(item);
      for (let i: number = size - 1; i >= index; --i)
        this.data_[i + items.length] = this.data_[i];
      for (let i: number = 0; i < items.length; ++i)
        this.data_[index + i] = items[i];

      return position;
    }
  }

  /* ---------------------------------------------------------
        ERASE
    --------------------------------------------------------- */
  /**
   * Erase the last element of the nonempty container.
   */
  protected _Pop_back(): void {
    this.data_.pop();
  }

  /**
   * Erase the elements in `[first, last)` without checking the iterators.
   *
   * @param first Start of the range, with an index in `[0, size())`.
   * @param last End of the range, at or after `first`; an index past the end
   * stands for `end()`.
   * @returns An iterator at the index of `first`.
   */
  protected _Erase_by_range(first: IteratorT, last: IteratorT): IteratorT {
    // ERASE ELEMENTS
    if (last.index() >= this.size()) {
      this.data_.length = first.index();
      return this.end();
    } else this.data_.splice(first.index(), last.index() - first.index());

    return first;
  }

  /* ---------------------------------------------------------------
        UTILITIES
    --------------------------------------------------------------- */
  /**
   * Test whether this container and `obj` share one native array.
   *
   * It compares the storage, not the elements: containers with equal elements
   * in separate arrays are unequal. {@link equal_to} calls it, so it also
   * decides whether iterators of the two containers can be equal.
   *
   * @param obj Container to compare with.
   */
  public equals(obj: SourceT): boolean {
    // ONLY A VECTOR IS ITS OWN SOURCE AND COMPARED, BUT A TYPE PARAMETER
    // CANNOT STATE THAT
    return this.data_ === (obj as SourceT & this).data_;
  }

  /**
   * Exchange the elements of this container and `obj`.
   *
   * Takes constant time. Iterators stay with their containers and keep their
   * indexes, so each then designates the exchanged element at its index, or
   * lies at or past the end; C++ iterators instead follow their elements into
   * the other container.
   *
   * @param obj Container to exchange the elements with.
   */
  public swap(obj: SourceT): void {
    // ONLY A VECTOR IS ITS OWN SOURCE AND SWAPPED, AS AN ORDERED CONTAINER
    // SWAPS ITS ELEMENT VECTORS WHOLE, BUT A TYPE PARAMETER CANNOT STATE THAT
    const other: SourceT & this = obj as SourceT & this;
    [this.data_, other.data_] = [other.data_, this.data_];
  }

  /**
   * Get the native array that stores the elements.
   *
   * It returns the storage itself, not a copy, so mutating the array mutates
   * the container.
   */
  public toJSON(): Array<T> {
    return this.data_;
  }
}
