//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IArrayContainer } from "../base/container/IArrayContainer";
import { ArrayContainer } from "../internal/container/linear/ArrayContainer";
import { _Copy_bits } from "../internal/container/linear/_Copy_bits";
import { _Fill_bits } from "../internal/container/linear/_Fill_bits";
import { _Write_bits } from "../internal/container/linear/_Write_bits";
import { ErrorGenerator } from "../internal/exception/ErrorGenerator";
import { _Is_array } from "../internal/functional/_Is_array";
import { ArrayIterator } from "../internal/iterator/ArrayIterator";
import { ArrayReverseIterator } from "../internal/iterator/ArrayReverseIterator";
import { NativeArrayIterator } from "../internal/iterator/disposable/NativeArrayIterator";
import { IForwardIterator } from "../iterator/IForwardIterator";

/**
 * Sequence container of booleans packed as bits.
 *
 * Stores 32 elements in each word, as C++ `std::vector<bool>` packs its
 * elements. Indexed access and `pop_back` take constant time, `push_back`
 * takes amortized constant time, and an insertion or erasure before the end
 * moves the elements after it a word at a time. The storage at least doubles
 * to grow, and never shrinks.
 *
 * Each iterator holds an index, so no mutation invalidates it: afterward, it
 * designates the element at its index, or lies at or past the end. C++ instead
 * invalidates the iterators that a mutation shifts or reallocates.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class VectorBoolean
  extends ArrayContainer<
    boolean,
    VectorBoolean,
    VectorBoolean,
    VectorBoolean.Iterator,
    VectorBoolean.ReverseIterator,
    boolean
  >
  implements
    IArrayContainer<
      boolean,
      VectorBoolean,
      VectorBoolean.Iterator,
      VectorBoolean.ReverseIterator
    >
{
  /**
   * Elements as bits, from the least significant bit of each word on. The bits
   * past the last element hold no particular value.
   */
  private data_: Uint32Array = new Uint32Array(0);

  /**
   * Number of elements.
   */
  private size_: number = 0;

  /* =========================================================
        CONSTRUCTORS & SEMI-CONSTRUCTORS
            - CONSTRUCTORS
            - ASSIGN & CLEAR
    ============================================================
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty vector of booleans.
   */
  public constructor();

  /**
   * Create a vector of booleans holding a copy of an array.
   *
   * Passes the elements to `push` as call arguments, or to `assign` as a range
   * when they number more than 32,768.
   *
   * @param array Elements in order.
   */
  public constructor(array: boolean[]);

  /**
   * Create a copy of a vector of booleans.
   *
   * @param obj Vector of booleans to copy.
   */
  public constructor(obj: VectorBoolean);

  /**
   * Create a vector of `n` copies of `val`.
   *
   * @param n Number of elements; a non-negative integer.
   * @param val Value of each element.
   */
  public constructor(n: number, val: boolean);

  /**
   * Create a vector of booleans from the elements of `[first, last)`.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  public constructor(
    first: Readonly<IForwardIterator<boolean>>,
    last: Readonly<IForwardIterator<boolean>>,
  );

  public constructor(...args: any[]) {
    super();

    if (args.length === 1 && args[0] instanceof VectorBoolean) {
      // COPY CONSTRUCTOR
      const obj: VectorBoolean = args[0];

      this.data_ = obj.data_.slice(0, Math.ceil(obj.size_ / 32));
      this.size_ = obj.size_;
    } else if (args.length === 1 && _Is_array(args[0])) {
      // INITIALIZER, WHICH ADMITS AN ARRAY OF ANOTHER REALM
      const array: boolean[] = args[0];
      // push() SPREADS ITS ITEMS AS CALL ARGUMENTS, WHICH OVERFLOWS THE STACK
      // FOR A LARGE ARRAY: assign() THE ARRAY AS A RANGE INSTEAD
      if (array.length <= MAX_PUSH_ARGUMENTS) this.push(...array);
      else
        this.assign(
          new NativeArrayIterator(array, 0),
          new NativeArrayIterator(array, array.length),
        );
    } else if (args.length === 2) {
      // ASSIGNER
      this.assign(args[0], args[1]);
    }
  }

  /* ---------------------------------------------------------
        ASSIGN & CLEAR
    --------------------------------------------------------- */
  /**
   * Replace the elements with `n` copies of `val`.
   *
   * Iterators keep their indexes, so each then designates the new element at
   * its index, or lies at or past the end.
   *
   * @param n Number of elements; a non-negative integer.
   * @param val Value of each element.
   */
  public assign(n: number, val: boolean): void;
  /**
   * Replace the elements with those of the range `[first, last)`.
   *
   * Iterators keep their indexes, so each then designates the new element at
   * its index, or lies at or past the end.
   *
   * @param first Start of the range.
   * @param last End of the range.
   * @throws {@link OutOfRange} when a nonempty range lies in this vector, after
   * erasing every element.
   */
  public assign<
    InputIterator extends Readonly<IForwardIterator<boolean, InputIterator>>,
  >(first: InputIterator, last: InputIterator): void;

  public assign(first: any, last: any): void {
    this.clear();
    this.insert(this.end(), first, last);
  }

  /**
   * Erase every element.
   *
   * Keeps the storage. Iterators keep their indexes, so each then lies at or
   * past the end.
   */
  public clear(): void {
    this.size_ = 0;
  }

  /**
   * Change the number of elements to `n`.
   *
   * Shrinking erases elements from the back, and growing appends `false`.
   * Iterators keep their indexes.
   *
   * @param n New number of elements; a non-negative integer.
   */
  public resize(n: number): void {
    const expansion: number = n - this.size();
    if (expansion > 0) this.insert(this.end(), expansion, false);
    else if (expansion < 0) this.erase(this.nth(n), this.end());
  }

  /**
   * Invert every element.
   *
   * Takes time linear in the number of elements, inverting a word at a time.
   */
  public flip(): void {
    const length: number = Math.ceil(this.size_ / 32);
    for (let i: number = 0; i < length; ++i) this.data_[i] = ~this.data_[i];
  }

  /**
   * Exchange the elements of this vector and `obj`.
   *
   * Takes constant time. Iterators stay with their containers and keep their
   * indexes, so each then designates the exchanged element at its index, or
   * lies at or past the end; C++ iterators instead follow their elements into
   * the other container.
   *
   * @param obj Vector of booleans to exchange the elements with.
   */
  public swap(obj: VectorBoolean): void {
    [this.data_, obj.data_] = [obj.data_, this.data_];
    [this.size_, obj.size_] = [obj.size_, this.size_];
  }

  /* =========================================================
        ACCESSORS
    ========================================================= */
  /**
   * Get this vector, which the iterators report as their source.
   */
  protected source(): VectorBoolean {
    return this;
  }

  /**
   * Get the number of elements.
   */
  public size(): number {
    return this.size_;
  }

  /**
   * Read the element at an index without checking the index.
   *
   * Takes constant time.
   *
   * @param index Zero-based index.
   * @returns The element at `index`, or the last element for an index at or
   * past the end.
   * @throws {@link OutOfRange} when `index` is negative or the vector is empty.
   */
  protected _At(index: number): boolean {
    if (index < 0)
      throw ErrorGenerator.negative_index(this.source(), "at", index);
    else if (this.size_ === 0)
      throw ErrorGenerator.excessive_index(this.source(), "at", index, 0);

    const i: number = index < this.size_ ? index : this.size_ - 1;
    return ((this.data_[Math.floor(i / 32)] >>> (i & 31)) & 1) === 1;
  }

  /**
   * Write the element at an index without checking the index.
   *
   * Takes constant time.
   *
   * @param index Zero-based index in `[0, size())`.
   * @param val New value of the element.
   */
  protected _Set(index: number, val: boolean): void {
    _Write_bits(this.data_, index, 1, val ? 1 : 0);
  }

  /**
   * Get the iterator at an index.
   *
   * C++ has no `nth`: TSTL adds it as `begin() + index`. The index is not
   * checked.
   *
   * @param index Zero-based integer index; `size()` gives `end()`.
   * @returns An iterator at `index`.
   */
  public nth(index: number): VectorBoolean.Iterator {
    return new VectorBoolean.Iterator(this as VectorBoolean, index);
  }

  /**
   * Make room for a number of elements, at least doubling the storage to grow.
   *
   * @param size Number of elements.
   */
  private _Reserve(size: number): void {
    const length: number = Math.ceil(size / 32);
    if (length <= this.data_.length) return;

    const data: Uint32Array = new Uint32Array(
      Math.max(length, 2 * this.data_.length),
    );
    data.set(this.data_);
    this.data_ = data;
  }

  /* =========================================================
        ELEMENTS I/O
            - PUSH & POP
            - INSERT
            - ERASE
    ============================================================
        PUSH & POP
    --------------------------------------------------------- */
  /**
   * Append the elements in argument order.
   *
   * C++ containers have no `push`: TSTL adds it after `Array.prototype.push`.
   * Takes amortized time linear in the number of elements to append. An
   * iterator equal to `end()` before the call designates the first appended
   * element afterward.
   *
   * @param items Elements to append.
   * @returns The number of elements after the insertion.
   */
  public push(...items: boolean[]): number {
    if (items.length === 0) return this.size();

    const first: NativeArrayIterator<boolean> = new NativeArrayIterator(
      items,
      0,
    );
    const last: NativeArrayIterator<boolean> = new NativeArrayIterator(
      items,
      items.length,
    );

    this._Insert_by_range(this.end(), first, last);
    return this.size();
  }

  /**
   * Append an element at the back.
   *
   * Takes amortized constant time. An iterator equal to `end()` before the call
   * designates the new element afterward.
   *
   * @param val Element to append.
   */
  public push_back(val: boolean): void {
    this._Reserve(this.size_ + 1);
    _Write_bits(this.data_, this.size_++, 1, val ? 1 : 0);
  }

  /**
   * Erase the last element of the nonempty vector.
   *
   * Takes constant time.
   */
  protected _Pop_back(): void {
    --this.size_;
  }

  /* ---------------------------------------------------------
        INSERT
    --------------------------------------------------------- */
  /**
   * Insert `n` copies of `val` before `pos`.
   *
   * Takes amortized time linear in `n` plus the number of elements after `pos`.
   *
   * @param pos Position to insert before, in `[begin(), end()]`.
   * @param n Number of copies; a non-negative integer.
   * @param val Element to insert.
   * @returns An iterator to the first inserted element, or `pos` when `n` is
   * 0.
   */
  protected _Insert_by_repeating_val(
    pos: VectorBoolean.Iterator,
    n: number,
    val: boolean,
  ): VectorBoolean.Iterator {
    const index: number = pos.index();
    this._Open_gap(index, n);
    _Fill_bits(this.data_, index, n, val);
    return this.nth(index);
  }

  /**
   * Insert the elements of `[first, last)` before `pos`.
   *
   * Takes amortized time linear in the length of the range plus the number of
   * elements after `pos`. Reads the whole range before it changes the vector,
   * so the range may lie in this vector.
   *
   * @param pos Position to insert before, in `[begin(), end()]`.
   * @param first Start of the range.
   * @param last End of the range.
   * @returns An iterator to the first inserted element, or `pos` when the
   * range is empty.
   */
  protected _Insert_by_range<
    InputIterator extends Readonly<IForwardIterator<boolean, InputIterator>>,
  >(
    pos: VectorBoolean.Iterator,
    first: InputIterator,
    last: InputIterator,
  ): VectorBoolean.Iterator {
    const items: VectorBoolean = new VectorBoolean();
    for (let it: InputIterator = first; !it.equals(last); it = it.next())
      items.push_back(it.value);

    const index: number = pos.index();
    this._Open_gap(index, items.size_);
    _Copy_bits(items.data_, 0, this.data_, index, items.size_);
    return this.nth(index);
  }

  /**
   * Move the elements from an index on toward the end.
   *
   * @param index Index of the first element to move, in `[0, size()]`.
   * @param n Number of places to move by. The elements in the gap hold no
   * particular value until they are written.
   */
  private _Open_gap(index: number, n: number): void {
    this._Reserve(this.size_ + n);
    _Copy_bits(this.data_, index, this.data_, index + n, this.size_ - index);
    this.size_ += n;
  }

  /* ---------------------------------------------------------
        ERASE
    --------------------------------------------------------- */
  /**
   * Erase the elements in `[first, last)` without checking the iterators.
   *
   * Takes time linear in the number of elements after the range.
   *
   * @param first Start of the range, with an index in `[0, size())`.
   * @param last End of the range, at or after `first`; an index past the end
   * stands for `end()`.
   * @returns An iterator at the index of `first`.
   */
  protected _Erase_by_range(
    first: VectorBoolean.Iterator,
    last: VectorBoolean.Iterator,
  ): VectorBoolean.Iterator {
    const from: number = Math.min(last.index(), this.size_);
    const to: number = first.index();
    _Copy_bits(this.data_, from, this.data_, to, this.size_ - from);
    this.size_ -= from - to;
    return this.nth(to);
  }
}

/**
 * Iterator types of {@link VectorBoolean}.
 */
export namespace VectorBoolean {
  // HEAD
  /**
   * Random-access iterator of {@link VectorBoolean}.
   */
  export type Iterator = ArrayIterator<boolean, VectorBoolean>;

  /**
   * Random-access reverse iterator of {@link VectorBoolean}.
   */
  export type ReverseIterator = ArrayReverseIterator<boolean, VectorBoolean>;

  // BODY
  /**
   * Constructor of {@link VectorBoolean.Iterator}.
   */
  export const Iterator: typeof ArrayIterator = ArrayIterator;
  /**
   * Constructor of {@link VectorBoolean.ReverseIterator}.
   */
  export const ReverseIterator: typeof ArrayReverseIterator =
    ArrayReverseIterator;
}

/**
 * Largest array that the array constructor passes to `push` as call arguments.
 *
 * Engines limit the call arguments by the stack, JavaScriptCore at 65,536 and
 * V8 at about 120,000 on its default stack, so a smaller count also leaves room
 * for the stack the caller already uses.
 */
const MAX_PUSH_ARGUMENTS: number = 32_768;
