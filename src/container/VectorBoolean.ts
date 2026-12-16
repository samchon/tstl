//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IArrayContainer } from "../base/container/IArrayContainer";
import { not_equal_to } from "../functional/not_equal_to";
import { ArrayContainer } from "../internal/container/linear/ArrayContainer";
import { ArrayIterator } from "../internal/iterator/ArrayIterator";
import { ArrayReverseIterator } from "../internal/iterator/ArrayReverseIterator";
import { NativeArrayIterator } from "../internal/iterator/disposable/NativeArrayIterator";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { Pair } from "../utility/Pair";
import { TreeMap } from "./TreeMap";

/**
 * Sequence container of booleans stored as runs of equal values.
 *
 * A {@link TreeMap} maps the first index of each run to its value. Indexed
 * access, `push_back` and `pop_back` take time logarithmic in the number of
 * runs, and insertion or erasure before the end rewrites the runs after the
 * position. Building from `N` elements in `R` runs, by a constructor or
 * `assign`, takes `O(N + R log R)` time, where C++ takes linear time. C++
 * `std::vector<bool>` packs the values as bits instead, with constant-time
 * indexed access and `pop_back`, and amortized constant-time `push_back`.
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
   * Map from the first index of each run to the value of the run.
   */
  private data_!: TreeMap<number, boolean>;

  /**
   * Number of elements.
   */
  private size_!: number;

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

      this.data_ = new TreeMap(obj.data_.begin(), obj.data_.end());
      this.size_ = obj.size_;
    } else if (
      args.length === 1 &&
      (args[0] instanceof Array || Array.isArray(args[0]))
    ) {
      // INITIALIZER, WHICH ADMITS AN ARRAY OF ANOTHER REALM
      const array: boolean[] = args[0];
      this.clear();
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
    } // DEFAULT CONSTRUCTOR
    else this.clear();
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
   * Iterators keep their indexes, so each then lies at or past the end.
   */
  public clear(): void {
    this.data_ = new TreeMap();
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
   * Takes time linear in the number of runs.
   */
  public flip(): void {
    for (const entry of this.data_) entry.second = !entry.second;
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
   * Takes time logarithmic in the number of runs.
   *
   * @param index Zero-based index.
   * @returns The element at `index`, or the last element for an index at or
   * past the end.
   * @throws {@link OutOfRange} when `index` is negative or the vector is empty.
   */
  protected _At(index: number): boolean {
    // FIND THE NEAREST NODE OF LEFT
    const it: TreeMap.Iterator<number, boolean> = this._Find_node(index);
    return it.second; // RETURNS
  }

  /**
   * Write the element at an index without checking the index.
   *
   * Splits or joins the runs around `index`. Takes time logarithmic in the
   * number of runs.
   *
   * @param index Zero-based index in `[0, size())`.
   * @param val New value of the element.
   */
  protected _Set(index: number, val: boolean): void {
    val = !!val; // SIFT

    // FIND THE NEAREAST NODE OF LEFT
    let it: TreeMap.Iterator<number, boolean> = this._Find_node(index);
    if (it.second === val) return; // NO NEED TO CHANGE

    //----
    // CHANGE VALUE
    //----
    if (it.first === index) {
      // CHANGE VALUE DIRECTLY
      it.second = val;
    } else {
      // EMPLACE NEW NODE
      it = this.data_.emplace(index, val).first;
    }

    //----
    // POST-PROCESS
    //----
    // THE LAST ELEMENT, NO POST-PROCESS REQUIRED
    if (index === this.size() - 1) return;

    // LIST UP NEIGHBORS
    const prev: TreeMap.Iterator<number, boolean> = it.prev();
    const next: TreeMap.Iterator<number, boolean> = it.next();

    // ARRANGE LEFT SIDE
    if (not_equal_to(prev, this.data_.end()) && prev.second === it.second)
      this.data_.erase(it);

    // ARRANGE RIGHT SIDE
    if (
      next.equals(this.data_.end()) ||
      next.first !== index + 1 ||
      next.second !== val
    ) {
      // 1) IT'S THE LAST NODE
      // 2) NEXT NODE DOES NOT POINT THE INDEX + 1 (NEAREST NEIGHBOR)
      // 3) NEXT NODE'S VALUE IS DIFFERENT WITH THE CHANGED VALUE
      //----
      // EMPLACE NEW NODE WITH OLD
      this.data_.emplace(index + 1, !val);
    } else {
      // NEXT NODE'S VALUE IS SAME WITH THE CHANGED VALUE
      //----
      // ERASE THE NEXT NODE
      this.data_.erase(next);
    }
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
   * Find the run holding an index.
   *
   * @param index Zero-based index.
   * @returns An iterator to the last run that starts at or before `index`, or
   * `end()` of the map when none does.
   */
  private _Find_node(index: number): TreeMap.Iterator<number, boolean> {
    return this.data_.upper_bound(index).prev();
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
   * Takes time linear in the number of elements, plus time logarithmic in the
   * number of runs for each new run. An iterator equal to `end()` before the
   * call designates the first appended element afterward.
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
   * Takes time logarithmic in the number of runs. An iterator equal to `end()`
   * before the call designates the new element afterward.
   *
   * @param val Element to append.
   */
  public push_back(val: boolean): void {
    const it: TreeMap.ReverseIterator<number, boolean> = this.data_.rbegin();
    const index: number = this.size_++;

    val = !!val; // SIFT

    // EMPLACE OR NOT
    if (this.data_.empty() || it.second !== val) this.data_.emplace(index, val);
  }

  /**
   * Erase the last element of the nonempty vector.
   *
   * Takes time logarithmic in the number of runs.
   */
  protected _Pop_back(): void {
    const it: TreeMap.ReverseIterator<number, boolean> = this.data_.rbegin();
    const index: number = --this.size_;

    // ERASE OR NOT
    if (it.first === index) this.data_.erase(it.base().prev());
  }

  /* ---------------------------------------------------------
        INSERT
    --------------------------------------------------------- */
  /**
   * Insert `n` copies of `val` before `pos` as one run.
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
    // RESERVE ELEMENTS -> THE REPEATED COUNT AND VALUE
    const elements: Pair<number, boolean>[] = [];
    elements.push(new Pair(n, val));

    // DO INSERT
    if (pos.equals(this.end())) return this._Insert_to_end(elements);
    else return this._Insert_to_middle(pos, elements);
  }

  /**
   * Insert the elements of `[first, last)` before `pos`.
   *
   * Takes time linear in the length of the range, plus time logarithmic in the
   * number of runs for each run of the range and each run after `pos`.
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
    // RESERVE ELEMENTS -> REPEATED SIZE & VALUE
    const elements: Pair<number, boolean>[] = [];

    for (let it: InputIterator = first; !it.equals(last); it = it.next()) {
      if (
        elements.length === 0 ||
        elements[elements.length - 1].second !== it.value
      )
        elements.push(new Pair(1, it.value));
      else ++elements[elements.length - 1].first;
    }

    if (pos.equals(this.end())) return this._Insert_to_end(elements);
    else return this._Insert_to_middle(pos, elements);
  }

  /**
   * Insert runs before `pos`.
   *
   * Cuts the runs from `pos` to the end and appends them after the new ones.
   *
   * @param pos Position to insert before, other than `end()`.
   * @param elements Runs to insert, as pairs of a length and a value. The cut
   * runs are appended to this array.
   * @returns An iterator to the first inserted element, or `pos` when the runs
   * are empty.
   */
  private _Insert_to_middle(
    pos: VectorBoolean.Iterator,
    elements: Pair<number, boolean>[],
  ): VectorBoolean.Iterator {
    const first: TreeMap.Iterator<number, boolean> = this._Find_node(
      pos.index(),
    );
    for (
      let it: TreeMap.Iterator<number, boolean> = first;
      !it.equals(this.data_.end());
      it = it.next()
    ) {
      // COMPUTE SIZE TO ENROLL
      const next: TreeMap.Iterator<number, boolean> = it.next();

      const sx: number =
        it.first < pos.index()
          ? pos.index() // POSITION TO INSERT
          : it.first; // CURRENT POINT
      const sy: number = next.equals(this.data_.end())
        ? this.size() // IT'S THE LAST ELEMENT
        : next.first; // TO NEXT ELEMENT

      // DO ENROLL
      const size: number = sy - sx;
      const value: boolean = !!it.second;

      elements.push(new Pair(size, value));
    }

    // ERASE BACK-SIDE ELEMENTS FOR THE POST-INSERTION
    this.size_ = pos.index();
    this.data_.erase(
      first.first === pos.index() ? first : first.next(),
      this.data_.end(),
    );

    // DO POST-INSERTION
    return this._Insert_to_end(elements);
  }

  /**
   * Append runs, joining each with the preceding run of the same value.
   *
   * @param elements Runs to append, as pairs of a length and a value; empty
   * runs are skipped.
   * @returns An iterator to the first appended element, or `end()` when every
   * run is empty.
   */
  private _Insert_to_end(
    elements: Pair<number, boolean>[],
  ): VectorBoolean.Iterator {
    const old_size: number = this.size();
    let last_value: boolean | null = this.data_.empty()
      ? null
      : this.data_.rbegin().second;

    for (const p of elements) {
      // AN EMPTY RUN OWNS NO INDEX, AND AN EQUAL RUN EXTENDS THE LAST ONE
      const index: number = this.size_;
      const value: boolean = !!p.second;
      this.size_ += p.first;
      if (p.first === 0 || value === last_value) continue;

      this.data_.emplace(index, value);
      last_value = value;
    }
    return this.begin().advance(old_size);
  }

  /* ---------------------------------------------------------
        ERASE
    --------------------------------------------------------- */
  /**
   * Erase the elements in `[first, last)` without checking the iterators.
   *
   * Cuts the runs from `first` to the end and appends back the part after
   * `last`. Takes time linear in the number of runs from `first` to the end,
   * times a factor logarithmic in the number of runs.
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
    const elements: Pair<number, boolean>[] = [];

    if (!last.equals(this.end())) {
      const last_index: number = Math.min(this.size(), last.index());

      for (
        let it: TreeMap.Iterator<number, boolean> = this._Find_node(last_index);
        !it.equals(this.data_.end());
        it = it.next()
      ) {
        const next: TreeMap.Iterator<number, boolean> = it.next();
        const sx: number = Math.max(it.first, last_index);
        const sy: number = next.equals(this.data_.end())
          ? this.size() // IT'S THE LAST ELEMENT
          : next.first; // TO NEXT ELEMENT
        const size: number = sy - sx;
        const value: boolean = it.second;

        elements.push(new Pair(size, value));
      }
    }

    this.size_ = first.index();
    this.data_.erase(this.data_.lower_bound(this.size_), this.data_.end());
    return this._Insert_to_end(elements);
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
