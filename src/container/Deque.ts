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
import { _Is_array } from "../internal/functional/_Is_array";
import { ArrayIterator } from "../internal/iterator/ArrayIterator";
import { ArrayReverseIterator } from "../internal/iterator/ArrayReverseIterator";
import { NativeArrayIterator } from "../internal/iterator/disposable/NativeArrayIterator";
import { IForwardIterator } from "../iterator/IForwardIterator";

/**
 * Sequence container with indexed access and insertion at both ends.
 *
 * It stores the elements in blocks of equal size and lists the blocks in a map,
 * as `std::deque` implementations do. Insertion and erasure of an element at
 * either end take constant time and move no other element; only the map, with
 * one slot per block, grows in amortized constant time. Elsewhere, they take
 * time linear in the number of elements inserted or erased plus the distance to
 * the nearer end.
 *
 * Each iterator holds an index, so no mutation invalidates it: afterward, it
 * designates the element at its index, or lies at or past the end. C++ instead
 * invalidates every iterator of a `std::deque` on insertion and on
 * `shrink_to_fit`, and on erasure anywhere but at either end.
 *
 * `insert` and `assign` read the whole input range before inserting any
 * element. A throw from the range leaves `insert` without effect and `assign`
 * with every element erased.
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
  /**
   * Blocks that hold the elements.
   */
  private storage_!: IStorage<T>;

  /**
   * Number that `capacity()` reports, at least the number of elements.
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
    if (args.length === 1 && _Is_array(args[0])) {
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
    this.storage_ = { map: [], head: 0, size: 0, shift: 0 };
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
   * Set the capacity to `n` rounded down.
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
    if (n < this.size()) return;

    this.capacity_ = n;
  }

  /**
   * Reduce the capacity to `size()` and free the unused slots of the map.
   *
   * Takes time linear in the number of blocks and moves no element.
   */
  public shrink_to_fit(): void {
    const { head, size } = this.storage_;
    const row: number = _Row(head);
    this._Relocate(row, size === 0 ? 0 : _Row(head + size - 1) - row + 1);
    this.capacity_ = size;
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
    [this.storage_, obj.storage_] = [obj.storage_, this.storage_];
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
    // THE CONSTRUCTOR LEAVES NO STORAGE AFTER AN ARGUMENT OF AN UNKNOWN TYPE
    return this.storage_?.size;
  }

  /**
   * Get the capacity, a count no less than `size()`.
   *
   * It is the count that `reserve` and `shrink_to_fit` set, or the grown count
   * once `size()` exceeds it: the greater of `size()` and the capacity times
   * {@link Deque.MAGNIFIER}, rounded down. The deque allocates each block when
   * an element needs it, so the capacity affects no other operation.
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
    return new Deque.ForOfAdaptor<T>(this.storage_);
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
   * @returns The element at `index`. An index at or past the end reads the
   * element at the index minus `size()`, and `undefined` when none is there.
   */
  protected _At(index: number): T {
    const { map, head, size } = this.storage_;
    const position: number = head + (index < size ? index : index - size);

    // A SLOT WITHOUT AN ELEMENT HOLDS UNDEFINED, AND ONE OUTSIDE THE BLOCKS
    // READS AS UNDEFINED
    const row: number = _Row(position);
    return map[row]?.[position - row * BLOCK_SIZE] as T;
  }

  /**
   * Write the element at an index without checking the index.
   *
   * @param index Zero-based index in `[0, size())`.
   * @param val New value of the element.
   */
  protected _Set(index: number, val: T): void {
    const { map, head } = this.storage_;
    const row: number = _Row(head + index);
    map[row]![head + index - row * BLOCK_SIZE] = val;
  }

  /* =========================================================
        ELEMENTS I/O
            - PUSH & POP
            - INSERT
            - ERASE
            - STORAGE
    ============================================================
        PUSH & POP
    --------------------------------------------------------- */
  /**
   * Append the elements in argument order.
   *
   * C++ containers have no `push`: TSTL adds it after `Array.prototype.push`.
   * Takes constant time per element. An iterator equal to `end()` before the
   * call designates the first appended element afterward.
   *
   * @param items Elements to append.
   * @returns The number of elements after the insertion.
   */
  public push(...items: T[]): number {
    this._Insert_items(this.size(), items);
    return this.size();
  }

  /**
   * Insert an element at the front.
   *
   * Takes constant time. Iterators keep their indexes, so each designates the
   * element preceding its former position, or lies at or past the end.
   *
   * @param val Element to insert.
   */
  public push_front(val: T): void {
    this._Grow_front(1);
    this._Set(0, val);
  }

  /**
   * Append an element at the back.
   *
   * Takes constant time. An iterator equal to `end()` before the call
   * designates the new element afterward.
   *
   * @param val Element to append.
   */
  public push_back(val: T): void {
    this._Grow_back(1);
    this._Set(this.storage_.size - 1, val);
  }

  /**
   * Erase the first element.
   *
   * Takes constant time. C++ leaves popping an empty deque undefined. Iterators
   * keep their indexes, so each designates the element following its former one,
   * or lies at or past the end.
   *
   * @throws {@link OutOfRange} when the deque is empty.
   */
  public pop_front(): void {
    if (this.empty()) throw ErrorGenerator.empty(this, "pop_front");

    this._Shrink_front(1);
  }

  /**
   * Erase the last element of the nonempty deque.
   */
  protected _Pop_back(): void {
    this._Shrink_back(1);
  }

  /* ---------------------------------------------------------
        INSERT
    --------------------------------------------------------- */
  /**
   * Insert the elements of `[first, last)` before `pos`.
   *
   * Reads the whole range into an array before changing the deque, so a throw
   * from the range leaves the deque unchanged. Takes time linear in the length
   * of the range plus the distance from `pos` to the nearer end.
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
    const items: T[] = [];
    for (; !first.equals(last); first = first.next()) items.push(first.value);

    this._Insert_items(pos.index(), items);
    return pos;
  }

  /**
   * Insert the elements of an array before an index.
   *
   * @param index Zero-based index in `[0, size()]`.
   * @param items Elements to insert, in order.
   */
  private _Insert_items(index: number, items: T[]): void {
    const length: number = items.length;
    const size: number = this.size();
    if (length === 0) return;

    // MAKE ROOM BY MOVING THE ELEMENTS ON THE SHORTER SIDE
    if (index < size - index) {
      this._Grow_front(length);
      for (let i: number = 0; i < index; ++i) this._Set(i, this._At(i + length));
    } else {
      this._Grow_back(length);
      for (let i: number = size - 1; i >= index; --i)
        this._Set(i + length, this._At(i));
    }
    for (let i: number = 0; i < length; ++i) this._Set(index + i, items[i]);
  }

  /* ---------------------------------------------------------
        ERASE
    --------------------------------------------------------- */
  /**
   * Erase the elements in `[first, last)` without checking the iterators.
   *
   * Takes time linear in the number of erased elements plus the distance from
   * the range to the nearer end.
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
    const size: number = this.size();
    const index: number = first.index();
    const length: number = Math.min(last.index(), size) - index;

    // CLOSE THE HOLE BY MOVING THE ELEMENTS ON THE SHORTER SIDE
    if (index < size - index - length) {
      for (let i: number = index - 1; i >= 0; --i)
        this._Set(i + length, this._At(i));
      this._Shrink_front(length);
    } else {
      for (let i: number = index + length; i < size; ++i)
        this._Set(i - length, this._At(i));
      this._Shrink_back(length);
    }
    return first;
  }

  /* ---------------------------------------------------------
        STORAGE
    --------------------------------------------------------- */
  /**
   * Add `n` empty slots before the first element, which the caller fills.
   *
   * @param n Number of slots to add.
   */
  private _Grow_front(n: number): void {
    const storage: IStorage<T> = this.storage_;
    this._Allocate(storage.head - n, storage.head);
    storage.head -= n;
    this._Resize(storage.size + n);
  }

  /**
   * Add `n` empty slots after the last element, which the caller fills.
   *
   * @param n Number of slots to add.
   */
  private _Grow_back(n: number): void {
    const storage: IStorage<T> = this.storage_;
    const tail: number = storage.head + storage.size;
    this._Allocate(tail, tail + n);
    this._Resize(storage.size + n);
  }

  /**
   * Clear the first `n` slots and free the blocks they leave empty.
   *
   * @param n Number of slots, at most `size()`.
   */
  private _Shrink_front(n: number): void {
    const storage: IStorage<T> = this.storage_;
    for (; n > 0; --n) {
      this._Set(0, undefined!);
      --storage.size;
      if (++storage.head % BLOCK_SIZE === 0)
        storage.map[_Row(storage.head) - 1] = undefined;
    }
  }

  /**
   * Clear the last `n` slots and free the blocks they leave empty.
   *
   * @param n Number of slots, at most `size()`.
   */
  private _Shrink_back(n: number): void {
    const storage: IStorage<T> = this.storage_;
    for (; n > 0; --n) {
      this._Set(--storage.size, undefined!);
      const tail: number = storage.head + storage.size;
      if (tail % BLOCK_SIZE === 0) storage.map[_Row(tail)] = undefined;
    }
  }

  /**
   * Record the number of elements, growing the capacity when it falls short.
   *
   * @param size New number of elements.
   */
  private _Resize(size: number): void {
    this.storage_.size = size;
    if (size > this.capacity_)
      // MAX (CAPACITY * 1.5, TARGET SIZE)
      this.capacity_ = Math.max(
        size,
        Math.floor(this.capacity_ * Deque.MAGNIFIER),
      );
  }

  /**
   * Allocate the missing blocks for the positions `[first, last)`.
   *
   * The positions adjoin those of the elements on either side, and can lie
   * outside the map. Then the map first grows to twice the blocks in use, half
   * of the free slots on each side, which changes the position of each element.
   *
   * @param first First position.
   * @param last Position after the last one.
   */
  private _Allocate(first: number, last: number): void {
    const storage: IStorage<T> = this.storage_;
    if (first < 0 || last > storage.map.length * BLOCK_SIZE) {
      const top: number = _Row(Math.min(first, storage.head));
      const bottom: number = _Row(
        Math.max(last, storage.head + storage.size) - 1,
      );
      const count: number = bottom - top + 1;
      const margin: number = Math.ceil(count / 2);

      const moved: number = this._Relocate(top - margin, count + 2 * margin);
      first += moved;
      last += moved;
    }

    for (let row: number = _Row(first); row <= _Row(last - 1); ++row)
      storage.map[row] ??= new Array<T | undefined>(BLOCK_SIZE).fill(undefined);
  }

  /**
   * Replace the map with one of `length` slots that begins at `row` of the old.
   *
   * Moves the blocks to their new rows, but none of the elements.
   *
   * @param row Row of the old map that becomes the first, possibly negative.
   * @param length Number of slots, enough for every block.
   * @returns The change in the position of each element.
   */
  private _Relocate(row: number, length: number): number {
    const storage: IStorage<T> = this.storage_;
    const map: IStorage<T>["map"] = [];
    for (let i: number = 0; i < length; ++i) map.push(storage.map[row + i]);

    const moved: number = -row * BLOCK_SIZE;
    storage.map = map;
    storage.head += moved;
    storage.shift += moved;
    return moved;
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
   * Number of rows that stored the elements in earlier releases.
   *
   * The number of blocks now follows `size()`, and nothing reads this constant.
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
   * Native iterator over the storage of a deque, for `for...of`.
   *
   * @internal
   */
  export class ForOfAdaptor<T> implements IterableIterator<T> {
    /**
     * Storage to read; `null` after its last element.
     */
    private storage_: IStorage<T> | null;
    /**
     * Position of the next element, less the `shift` of the storage.
     */
    private position_: number;

    /**
     * Create a native iterator at the first element of the storage.
     *
     * @param storage Storage to read.
     */
    public constructor(storage: IStorage<T>) {
      this.storage_ = storage;
      this.position_ = storage.head - storage.shift;
    }

    /**
     * Yield the next element of the storage.
     *
     * Skips the elements erased from the front since the previous call.
     *
     * @returns The next element, or a done result after the last one.
     */
    public next(): IteratorResult<T> {
      if (this.storage_ !== null) {
        const { map, head, size, shift } = this.storage_;
        const position: number = Math.max(this.position_ + shift, head);
        const tail: number = head + size;

        // THE PASS ENDS WITH THE ELEMENT THAT IS THE LAST ONE NOW
        this.position_ = position + 1 - shift;
        if (position + 1 >= tail) this.storage_ = null;

        if (position < tail) {
          const row: number = _Row(position);
          const value: T = map[row]![position - row * BLOCK_SIZE] as T;
          return { done: false, value };
        }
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

/**
 * Storage of a {@link Deque}.
 *
 * A position counts the slots of the blocks from the first row of the map, so
 * the elements hold the positions `[head, head + size)`.
 */
interface IStorage<T> {
  /**
   * Blocks of {@link BLOCK_SIZE} slots, by row. Rows without an element hold
   * `undefined`, except that the row next to an end can hold an empty block.
   * Slots without an element hold `undefined` too.
   */
  map: Array<Array<T | undefined> | undefined>;
  /**
   * Position of the first element.
   */
  head: number;
  /**
   * Number of elements.
   */
  size: number;
  /**
   * Sum of the changes that replacing the map made to the positions.
   */
  shift: number;
}

/**
 * Get the row of the block that holds a position.
 *
 * @param position Position, which can be negative.
 */
function _Row(position: number): number {
  return Math.floor(position / BLOCK_SIZE);
}

/**
 * Number of elements in a block.
 */
const BLOCK_SIZE: number = 64;
