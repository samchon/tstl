//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IArrayContainer } from "../base/container/IArrayContainer";
import { InvalidArgument } from "../exception/InvalidArgument";
import { ArrayContainer } from "../internal/container/linear/ArrayContainer";
import { ErrorGenerator } from "../internal/exception/ErrorGenerator";
import { ArrayIterator } from "../internal/iterator/ArrayIterator";
import { ArrayReverseIterator } from "../internal/iterator/ArrayReverseIterator";
import { NativeArrayIterator } from "../internal/iterator/disposable/NativeArrayIterator";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { distance } from "../iterator/distance";
import { Pair } from "../utility/Pair";

/**
 * Sequence container with indexed access and insertion at both ends.
 *
 * It stores the elements in rows, at most {@link Deque.ROW_SIZE} native arrays.
 * Insertion anywhere but the back takes amortized time linear in the length of
 * the rows it changes: when the capacity runs out, it rebuilds the rows in time
 * linear in the new size. Erasure anywhere but the back takes time linear in
 * the length of the rows it changes. `std::deque` takes constant time per
 * element at either end, and elsewhere time linear in the number of elements
 * inserted or erased plus the distance to the nearer end.
 *
 * Each iterator holds an index, so no mutation invalidates it: afterward, it
 * designates the element at its index, or lies at or past the end. C++ instead
 * invalidates every iterator of a `std::deque` on insertion and on
 * `shrink_to_fit`, and on erasure anywhere but at either end.
 *
 * When `erase` spans rows and leaves elements in both the first and the last
 * row it touches, and those rows total at most `capacity()` divided by
 * {@link Deque.ROW_SIZE} elements, it joins them by passing the second as
 * call arguments. It then throws a native `RangeError`, after erasing, when
 * that row outnumbers the engine's limit on call arguments.
 *
 * `insert` and `assign` count an input range with {@link distance} before
 * reading its elements. A throw while counting leaves `insert` without effect
 * and `assign` with every element erased. A throw while reading corrupts the
 * deque, unless the insertion is before the end and exceeds the capacity, which
 * builds new rows first. Otherwise the rows keep the elements read before the
 * throw, but `size()` does not count them, and an insertion before the end also
 * loses the elements of its row from the position on.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class Deque<T>
  extends ArrayContainer<
    T,
    Deque<T>,
    Deque<T>,
    Deque.Iterator<T>,
    Deque.ReverseIterator<T>,
    T
  >
  implements
    IArrayContainer<T, Deque<T>, Deque.Iterator<T>, Deque.ReverseIterator<T>>
{
  // Segments hold elements in their logical order. The row count is capped at
  // Deque.ROW_SIZE, and the target row length depends on the current capacity.
  /**
   * Rows of the elements in order, at most {@link Deque.ROW_SIZE} of them.
   */
  private matrix_!: Array<Array<T>>;

  // Number of elements stored in the {@link Deque}.
  /**
   * Number of elements.
   */
  private size_!: number;

  // Maximum capacity that current {@link matrix_} can store in.
  /**
   * Number of elements that the rows hold before they are rebuilt.
   */
  private capacity_!: number;

  /* =========================================================
        CONSTRUCTORS & SEMI-CONSTRUCTORS
            - CONSTRUCTORS
            - ASSIGN, RESERVE & CLEAR
            - RESERVE
    ============================================================
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty deque.
   */
  public constructor();

  /**
   * Create a deque holding a copy of an array.
   *
   * @param items Elements in order.
   */
  public constructor(items: T[]);

  /**
   * Create a copy of a deque.
   *
   * @param obj Deque to copy.
   */
  public constructor(obj: Deque<T>);

  /**
   * Create a deque of `size` copies of `val`.
   *
   * @param size Number of elements; a non-negative integer.
   * @param val Value of each element.
   */
  public constructor(size: number, val: T);

  /**
   * Create a deque from the elements of `[first, last)`.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  public constructor(
    first: Readonly<IForwardIterator<T>>,
    last: Readonly<IForwardIterator<T>>,
  );

  public constructor(...args: any[]) {
    super();

    // CONSTRUCTORS BRANCH
    if (args.length === 0) {
      this.clear();
    }
    if (
      args.length === 1 &&
      (args[0] instanceof Array || Array.isArray(args[0]))
    ) {
      // INITIALIZER CONSTRUCTOR, WHICH ADMITS AN ARRAY OF ANOTHER REALM
      const array: Array<T> = args[0];
      const first: NativeArrayIterator<T> = new NativeArrayIterator(array, 0);
      const last: NativeArrayIterator<T> = new NativeArrayIterator(
        array,
        array.length,
      );

      this.assign(first, last);
    } else if (args.length === 1 && args[0] instanceof Deque) {
      // COPY CONSTRUCTOR
      const container: Deque<T> = args[0];
      this.assign(container.begin(), container.end());
    } else if (args.length === 2) {
      // ASSIGN CONSTRUCTOR
      this.assign(args[0], args[1]);
    }
  }

  /* ---------------------------------------------------------
        ASSIGN, RESERVE & CLEAR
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
  public assign(n: number, val: T): void;

  /**
   * Replace the elements with those of the range `[first, last)`.
   *
   * Iterators keep their indexes, so each then designates the new element at
   * its index, or lies at or past the end.
   *
   * As in C++, the range must not lie in this deque: every element then
   * becomes `undefined`.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  public assign<
    InputIterator extends Readonly<IForwardIterator<T, InputIterator>>,
  >(first: InputIterator, last: InputIterator): void;

  public assign(first: any, second: any): void {
    // CLEAR PREVIOUS CONTENTS
    this.clear();

    // INSERT ITEMS
    this.insert(this.end(), first, second);
  }

  /**
   * Erase every element and reset the capacity to {@link Deque.MIN_CAPACITY}.
   *
   * Iterators keep their indexes, so each then lies at or past the end.
   */
  public clear(): void {
    // CLEAR CONTENTS
    this.matrix_ = [[]];

    // RE-INDEX
    this.size_ = 0;
    this.capacity_ = Deque.MIN_CAPACITY;
  }

  /**
   * Change the number of elements to `n`.
   *
   * Shrinking erases elements from the back. Growing appends `undefined`,
   * where C++ appends value-initialized elements. A fractional `n` is rounded
   * down. Iterators keep their indexes.
   *
   * @param n New number of elements; a non-negative number.
   * @throws {@link InvalidArgument} when `n` is not 0 and rounds down to 0 or
   * less.
   */
  public resize(n: number): void {
    // 0 EMPTIES THE DEQUE, WHICH _Emend() REJECTS
    if (n !== 0) n = Deque._Emend(n, "resize");

    const expansion: number = n - this.size();
    if (expansion > 0) this.insert(this.end(), expansion, undefined!);
    else if (expansion < 0) this.erase(this.nth(n), this.end());
  }

  /**
   * Set the capacity to `n` rounded down, rebuilding the rows.
   *
   * Only an `n` that rounds down to `size()` or more changes the capacity, and
   * it can reduce it. An `n` of 0, or one that rounds down to a positive count
   * below `size()`, does nothing. `std::deque` has no `reserve`: TSTL adds it
   * after `std::vector::reserve`, which never reduces the capacity.
   *
   * @param n Number of elements to hold.
   * @throws {@link InvalidArgument} when `n` is not 0 and rounds down to 0 or
   * less.
   */
  public reserve(n: number): void {
    // 0 AND POSITIVE COUNTS BELOW size() KEEP THE CAPACITY, WHICH MUST HOLD
    // size()
    if (n === 0) return;
    n = Deque._Emend(n, "reserve");
    if (n < this.size_) return;

    this._Reserve(n);
  }

  /**
   * Rebuild the rows for a capacity of `n`, keeping the elements.
   *
   * Takes time linear in `size()`.
   *
   * @param n New capacity, at least `size()`.
   */
  private _Reserve(n: number): void {
    // NEW MEMBERS TO BE ASSSIGNED
    const matrix: T[][] = [[]];
    const length: number = this._Compute_col_size(n);

    //--------
    // RE-FILL
    //--------
    for (let r: number = 0; r < this.matrix_.length; ++r) {
      const row: T[] = this.matrix_[r];

      for (let c: number = 0; c < row.length; ++c) {
        let new_row: T[] = matrix[matrix.length - 1];
        if (matrix.length < Deque.ROW_SIZE && new_row.length === length) {
          new_row = [];
          matrix.push(new_row);
        }
        new_row.push(row[c]);
      }
    }

    // ASSIGN MEMBERS
    this.matrix_ = matrix;
    this.capacity_ = n;
  }

  /**
   * Reduce the capacity to `size()`.
   */
  public shrink_to_fit(): void {
    this._Reserve(this.size());
  }

  /**
   * Exchange the elements of this deque and `obj`.
   *
   * Takes constant time. Iterators stay with their containers and keep their
   * indexes, so each then designates the exchanged element at its index, or
   * lies at or past the end; C++ iterators instead follow their elements into
   * the other container.
   *
   * @param obj Deque to exchange the elements with.
   */
  public swap(obj: Deque<T>): void {
    this._Swap(obj);
  }

  /**
   * Exchange the rows, the size and the capacity of this deque and `obj`.
   *
   * @param obj Deque to exchange the storage with.
   */
  private _Swap(obj: Deque<T>): void {
    // SWAP CONTENTS
    [this.matrix_, obj.matrix_] = [obj.matrix_, this.matrix_];
    [this.size_, obj.size_] = [obj.size_, this.size_];
    [this.capacity_, obj.capacity_] = [obj.capacity_, this.capacity_];
  }

  /**
   * Round a count down and check that it is positive.
   *
   * @param n Count to round.
   * @param method Name of the public method, for the error message.
   * @returns `n` rounded down.
   * @throws {@link InvalidArgument} when `n` rounds down to 0 or less.
   */
  private static _Emend(n: number, method: string): number {
    n = Math.floor(n);
    if (n <= 0)
      throw new InvalidArgument(
        `Error on Deque.${method}(): n must be positive integer -> (n = ${n})`,
      );

    return n;
  }

  /* =========================================================
        ACCESSORS
            - BASIC ELEMENTS
            - INDEX ACCESSORS
    ============================================================
        BASIC ELEMENTS
    --------------------------------------------------------- */
  /**
   * Get the number of elements.
   */
  public size(): number {
    return this.size_;
  }

  /**
   * Get the number of elements the deque holds before it rebuilds its rows.
   *
   * `std::deque` has no `capacity`: TSTL adds it after `std::vector::capacity`.
   */
  public capacity(): number {
    return this.capacity_;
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
  public nth(index: number): Deque.Iterator<T> {
    return new Deque.Iterator(this as Deque<T>, index);
  }

  /**
   * Get a native iterator over the elements, for `for...of`.
   *
   * @returns An iterator yielding the elements in order.
   */
  public [Symbol.iterator](): IterableIterator<T> {
    return new Deque.ForOfAdaptor<T>(this.matrix_);
  }

  /**
   * Get this deque, which the iterators report as their source.
   */
  protected source(): Deque<T> {
    return this;
  }

  /* ---------------------------------------------------------
        INDEX ACCESSORS
    --------------------------------------------------------- */
  /**
   * Read the element at an index without checking the index.
   *
   * @param index Zero-based index.
   * @returns The element at `index`. Outside `[0, size())`, `undefined` or
   * another element: an index at or past the end reads the last row at the
   * index minus `size()`.
   */
  protected _At(index: number): T {
    const indexPair: Pair<number, number> = this._Fetch_index(index);
    return this.matrix_[indexPair.first][indexPair.second];
  }

  /**
   * Write the element at an index without checking the index.
   *
   * @param index Zero-based index in `[0, size())`.
   * @param val New value of the element.
   */
  protected _Set(index: number, val: T): void {
    const indexPair: Pair<number, number> = this._Fetch_index(index);
    this.matrix_[indexPair.first][indexPair.second] = val;
  }

  /**
   * Find the row and the column of an index.
   *
   * An index at or past the end gives the last row and the index minus
   * `size()` as the column.
   *
   * @param index Zero-based index.
   * @returns A pair of the row and the column.
   */
  private _Fetch_index(index: number): Pair<number, number> {
    // Fetch row and column's index.
    let row: number;
    for (row = 0; row < this.matrix_.length; row++) {
      const array: Array<T> = this.matrix_[row];
      if (index < array.length) break;

      index -= array.length;
    }

    if (row === this.matrix_.length) row--;

    return new Pair(row, index);
  }

  /**
   * Compute the target row length for a capacity.
   *
   * @param capacity Capacity to lay out. Defaults to `capacity()`.
   * @returns The capacity divided by {@link Deque.ROW_SIZE}, rounded down, and
   * at least 1.
   */
  private _Compute_col_size(capacity = this.capacity_): number {
    // Get column size; {@link capacity_ capacity} / {@link ROW_SIZE row}.
    return Math.max(1, Math.floor(capacity / Deque.ROW_SIZE));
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
   * Takes amortized constant time per element. An iterator equal to `end()`
   * before the call designates the first appended element afterward.
   *
   * @param items Elements to append.
   * @returns The number of elements after the insertion.
   */
  public push(...items: T[]): number {
    if (items.length === 0) return this.size();

    // INSERT BY RANGE
    const first: NativeArrayIterator<T> = new NativeArrayIterator(items, 0);
    const last: NativeArrayIterator<T> = new NativeArrayIterator(
      items,
      items.length,
    );

    this._Insert_by_range(this.end(), first, last);

    // RETURN SIZE
    return this.size();
  }

  /**
   * Insert an element at the front.
   *
   * Takes amortized time linear in the length of the first row, where
   * `std::deque::push_front` takes constant time. Iterators keep their indexes,
   * so each designates the element preceding its former position, or lies at or
   * past the end.
   *
   * @param val Element to insert.
   */
  public push_front(val: T): void {
    // ADD CAPACITY & ROW
    this._Try_expand_capacity(this.size_ + 1);
    this._Try_add_row_at_front();

    // INSERT VALUE
    this.matrix_[0].unshift(val);
    ++this.size_;
  }

  /**
   * Append an element at the back.
   *
   * Takes amortized constant time, where `std::deque::push_back` takes constant
   * time: when the capacity runs out, it rebuilds the rows in time linear in
   * the new size. An iterator equal to `end()` before the call designates the
   * new element afterward.
   *
   * @param val Element to append.
   */
  public push_back(val: T): void {
    // ADD CAPACITY & ROW
    this._Try_expand_capacity(this.size_ + 1);
    this._Try_add_row_at_back();

    // INSERT VALUE
    this.matrix_[this.matrix_.length - 1].push(val);
    ++this.size_;
  }

  /**
   * Erase the first element.
   *
   * Takes time linear in the length of the first row, where
   * `std::deque::pop_front` takes constant time. C++ leaves popping an empty
   * deque undefined. Iterators keep their indexes, so each designates the
   * element following its former one, or lies at or past the end.
   *
   * @throws {@link OutOfRange} when the deque is empty.
   */
  public pop_front(): void {
    if (this.empty()) throw ErrorGenerator.empty(this, "pop_front");

    // EREASE FIRST ELEMENT
    this.matrix_[0].shift();
    if (this.matrix_[0].length === 0 && this.matrix_.length > 1)
      this.matrix_.shift();

    // SHRINK SIZE
    this.size_--;
  }

  /**
   * Erase the last element of the nonempty deque.
   */
  protected _Pop_back(): void {
    // ERASE LAST ELEMENT
    const lastArray: Array<T> = this.matrix_[this.matrix_.length - 1];
    lastArray.pop();

    if (lastArray.length === 0 && this.matrix_.length > 1) this.matrix_.pop();

    // SHRINK SIZE
    this.size_--;
  }

  /* ---------------------------------------------------------
        INSERT
    --------------------------------------------------------- */
  /**
   * Insert the elements of `[first, last)` before `pos`.
   *
   * Counts the range with {@link distance} before reading it, so it traverses
   * the range twice unless the iterators have `index()`. Takes time linear in
   * the length of the range plus the length of the row holding `pos`, or in
   * the new size when the capacity runs out and the rows are rebuilt.
   *
   * @param pos Position to insert before, in `[begin(), end()]`.
   * @param first Start of the range.
   * @param last End of the range.
   * @returns An iterator to the first inserted element, or `pos` when the
   * range is empty.
   */
  protected _Insert_by_range<
    InputIterator extends Readonly<IForwardIterator<T, InputIterator>>,
  >(
    pos: Deque.Iterator<T>,
    first: InputIterator,
    last: InputIterator,
  ): Deque.Iterator<T> {
    const size: number =
      this.size_ +
      distance<Readonly<IForwardIterator<T, InputIterator>>>(first, last);
    if (size === this.size_)
      // FIRST === LAST
      return pos;

    if (pos.equals(this.end())) {
      // EXPAND CAPACITY IF REQUIRED
      this._Try_expand_capacity(size);

      // INSERT TO END
      this._Insert_to_end(first, last);

      // CHANGE POS TO RETURN
      pos = this.nth(this.size_);
    } else {
      // INSERT ITEMS IN THE MIDDLE
      if (size > this.capacity_) {
        // A TEMPORARY DEQUE
        const deque: Deque<T> = new Deque<T>();
        deque._Reserve(
          Math.max(size, Math.floor(this.capacity_ * Deque.MAGNIFIER)),
        );

        // INSERT ITEM SEQUENTIALLY
        deque._Insert_to_end(this.begin(), pos);
        deque._Insert_to_end(first, last);
        deque._Insert_to_end(pos, this.end());

        // AND SWAP THIS WITH THE TEMP
        this._Swap(deque);
      } else this._Insert_to_middle(pos, first, last);
    }

    this.size_ = size;
    return pos;
  }

  /**
   * Insert the elements of `[first, last)` before `pos` within the capacity.
   *
   * Moves the rest of the row holding `pos` behind the new elements, and adds
   * rows while fewer than {@link Deque.ROW_SIZE} exist. The caller updates the
   * size.
   *
   * @param pos Position to insert before, other than `end()`.
   * @param first Start of the range.
   * @param last End of the range.
   */
  private _Insert_to_middle<
    InputIterator extends Readonly<IForwardIterator<T, InputIterator>>,
  >(pos: Deque.Iterator<T>, first: InputIterator, last: InputIterator): void {
    const col_size: number = this._Compute_col_size();

    // POSITION OF MATRIX
    const indexes: Pair<number, number> = this._Fetch_index(pos.index());
    let row: Array<T> = this.matrix_[indexes.first];
    const col: number = indexes.second;

    // MOVE BACK SIDE TO TEMPORARY ARRAY
    const back_items: Array<T> = row.splice(col);

    // INSERT ITEMS
    for (; !first.equals(last); first = first.next()) {
      if (row.length === col_size && this.matrix_.length < Deque.ROW_SIZE) {
        row = new Array<T>();

        const spliced_array: T[][] = this.matrix_.splice(++indexes.first);
        this.matrix_.push(row);
        this.matrix_.push(...spliced_array);
      }
      row.push(first.value);
    }

    // INSERT ITEMS IN THE BACK SIDE
    for (let i: number = 0; i < back_items.length; ++i) {
      if (row.length === col_size && this.matrix_.length < Deque.ROW_SIZE) {
        row = new Array<T>();

        const spliced_array: T[][] = this.matrix_.splice(++indexes.first);
        this.matrix_.push(row);
        this.matrix_.push(...spliced_array);
      }
      row.push(back_items[i]);
    }
  }

  /**
   * Append the elements of `[first, last)` to the rows.
   *
   * The caller updates the size and the capacity.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  private _Insert_to_end<
    InputIterator extends Readonly<IForwardIterator<T, InputIterator>>,
  >(first: InputIterator, last: InputIterator): void {
    // INSERT ITEMS IN THE BACK
    for (; !first.equals(last); first = first.next()) {
      // ADD ROW IF REQUIRED
      this._Try_add_row_at_back();

      // INSERT VALUE
      this.matrix_[this.matrix_.length - 1].push(first.value);
    }
  }

  /**
   * Rebuild the rows when the capacity is less than `size`.
   *
   * The new capacity is the greater of `size` and the current capacity times
   * {@link Deque.MAGNIFIER}, rounded down.
   *
   * @param size Number of elements to hold.
   * @returns Whether the rows were rebuilt.
   */
  private _Try_expand_capacity(size: number): boolean {
    if (size <= this.capacity_) return false;

    // MAX (CAPACITY * 1.5, TARGET SIZE)
    size = Math.max(size, Math.floor(this.capacity_ * Deque.MAGNIFIER));
    this._Reserve(size);

    return true;
  }

  /**
   * Prepend an empty row when the first row is full.
   *
   * Adds no row when {@link Deque.ROW_SIZE} rows exist. It replaces the row
   * table instead of changing it, so a native iterator that reads the old
   * table is unaffected.
   *
   * @returns Whether a row was added.
   */
  private _Try_add_row_at_front(): boolean {
    const col_size: number = this._Compute_col_size();

    if (
      this.matrix_[0].length >= col_size &&
      this.matrix_.length < Deque.ROW_SIZE
    ) {
      // Keep the row table referenced by active iterators intact.
      this.matrix_ = [[], ...this.matrix_];
      return true;
    } else return false;
  }

  /**
   * Append an empty row when the last row is full.
   *
   * Adds no row when {@link Deque.ROW_SIZE} rows exist.
   *
   * @returns Whether a row was added.
   */
  private _Try_add_row_at_back(): boolean {
    const col_size: number = this._Compute_col_size();

    if (
      this.matrix_[this.matrix_.length - 1].length >= col_size &&
      this.matrix_.length < Deque.ROW_SIZE
    ) {
      this.matrix_.push([]);
      return true;
    } else return false;
  }

  /* ---------------------------------------------------------
        ERASE
    --------------------------------------------------------- */
  /**
   * Erase the elements in `[first, last)` without checking the iterators.
   *
   * Takes time linear in the length of the rows that the range touches. Joins
   * the two rows around the gap when they fit in one row, passing the second
   * as call arguments, which throws a native `RangeError` when it outnumbers
   * the engine's limit on call arguments.
   *
   * @param first Start of the range, with an index in `[0, size())`.
   * @param last End of the range, at or after `first`; an index past the end
   * stands for `end()`.
   * @returns An iterator at the index of `first`.
   */
  protected _Erase_by_range(
    first: Deque.Iterator<T>,
    last: Deque.Iterator<T>,
  ): Deque.Iterator<T> {
    // INDEXING
    let size: number;
    if (last.index() >= this.size())
      // LAST IS END()
      size = this.size() - first.index();
    // LAST IS NOT END()
    else size = last.index() - first.index();

    this.size_ -= size;

    // ERASING
    let first_row: T[] | null = null;
    let second_row: T[] | null = null;
    let i: number = 0;

    while (size !== 0) {
      // FIND MATCHED ROW AND COLUMN
      const indexes: Pair<number, number> = this._Fetch_index(first.index());
      const row: Array<T> = this.matrix_[indexes.first];
      const col: number = indexes.second;

      // EARSE FROM THE ROW
      const my_delete_size: number = Math.min(size, row.length - col);
      row.splice(col, my_delete_size);

      // TO MERGE
      if (row.length !== 0)
        if (i === 0) first_row = row;
        else second_row = row;

      // ERASE THE ENTIRE ROW IF REQUIRED
      if (row.length === 0 && this.matrix_.length > 1)
        this.matrix_.splice(indexes.first, 1);

      // TO THE NEXT STEP
      size -= my_delete_size;
      ++i;
    }

    // MERGE FIRST AND SECOND ROW
    if (
      first_row !== null &&
      second_row !== null &&
      first_row.length + second_row.length <= this._Compute_col_size()
    ) {
      first_row.push(...second_row);
      this.matrix_.splice(this.matrix_.indexOf(second_row), 1);
    }

    return first;
  }
}

/**
 * Iterator types and storage constants of {@link Deque}.
 */
export namespace Deque {
  //----
  // ITERATORS
  //----
  // HEAD
  /**
   * Random-access iterator of {@link Deque}.
   */
  export type Iterator<T> = ArrayIterator<T, Deque<T>>;

  /**
   * Random-access reverse iterator of {@link Deque}.
   */
  export type ReverseIterator<T> = ArrayReverseIterator<T, Deque<T>>;

  // BODY
  /**
   * Constructor of {@link Deque.Iterator}.
   */
  export const Iterator: typeof ArrayIterator = ArrayIterator;
  /**
   * Constructor of {@link Deque.ReverseIterator}.
   */
  export const ReverseIterator: typeof ArrayReverseIterator =
    ArrayReverseIterator;

  //----
  // CONSTANTS
  //----
  /**
   * Maximum number of rows that store the elements.
   */
  export const ROW_SIZE = 8;

  /**
   * Capacity that `clear()` resets to and that every constructor starts from.
   */
  export const MIN_CAPACITY = 36;

  /**
   * Factor by which the capacity grows when it runs out.
   */
  export const MAGNIFIER = 1.5;

  /**
   * Native iterator over the rows of a deque, for `for...of`.
   *
   * @internal
   */
  export class ForOfAdaptor<T> implements IterableIterator<T> {
    /**
     * Rows to read.
     */
    private matrix_: T[][];
    /**
     * Row of the next element.
     */
    private row_: number;
    /**
     * Column of the next element.
     */
    private col_: number;

    /**
     * Create a native iterator at the first element of the rows.
     *
     * @param matrix Rows to read.
     */
    public constructor(matrix: T[][]) {
      this.matrix_ = matrix;
      this.row_ = 0;
      this.col_ = 0;
    }

    /**
     * Yield the next element of the rows.
     *
     * @returns The next element, or a done result after the last row.
     */
    public next(): IteratorResult<T> {
      while (this.row_ < this.matrix_.length) {
        const row: T[] = this.matrix_[this.row_];
        const col: number = this.col_++;
        if (this.col_ >= row.length) {
          ++this.row_;
          this.col_ = 0;
        }

        if (col < row.length) return { done: false, value: row[col] };
      }
      return { done: true, value: undefined };
    }

    /**
     * Get this iterator, so that `for...of` accepts it.
     */
    public [Symbol.iterator](): IterableIterator<T> {
      return this;
    }
  }
}
