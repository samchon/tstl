//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IArrayContainer } from "../base/container/IArrayContainer";
import { not_equal_to } from "../functional/not_equal_to";
import { ArrayContainer } from "../internal/container/linear/ArrayContainer";
import { _Assign_arguments } from "../internal/container/linear/_Assign_arguments";
import { _Construct_linear } from "../internal/container/linear/_Construct_linear";
import { _Linear_arguments } from "../internal/container/linear/_Linear_arguments";
import { ArrayIterator } from "../internal/iterator/ArrayIterator";
import { ArrayReverseIterator } from "../internal/iterator/ArrayReverseIterator";
import { NativeArrayIterator } from "../internal/iterator/disposable/NativeArrayIterator";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { Pair } from "../utility/Pair";
import { TreeMap } from "./TreeMap";

/**
 * Sequence of booleans stored as runs of equal values.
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
   * Stores the starting indexes and values of runs of equal bits.
   */
  private data_!: TreeMap<number, boolean>;

  /**
   * Number of boolean elements represented by the stored runs.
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
   * Create an empty VectorBoolean.
   */
  public constructor();

  /**
   * Create a VectorBoolean containing the supplied elements.
   *
   * @param array Initial elements.
   */
  public constructor(array: boolean[]);

  /**
   * Create a VectorBoolean from an existing instance.
   *
   * @param obj Source object to copy.
   */
  public constructor(obj: VectorBoolean);

  /**
   * Create a VectorBoolean with `n` copies of `val`.
   *
   * @param n Number of initial elements.
   * @param val Value assigned to each element.
   */
  public constructor(n: number, val: boolean);

  /**
   * Create a VectorBoolean from the elements in `[first, last)`.
   *
   * @param first Start of the input range.
   * @param last Exclusive end of the input range.
   */
  public constructor(
    first: Readonly<IForwardIterator<boolean>>,
    last: Readonly<IForwardIterator<boolean>>,
  );

  public constructor(...args: _Linear_arguments<boolean, VectorBoolean>) {
    super();
    _Construct_linear<boolean, VectorBoolean>(VectorBoolean, args, {
      empty: () => this.clear(),
      items: (items) => {
        this.clear();
        this.push(...items);
      },
      copy: (obj) => {
        this.data_ = new TreeMap(obj.data_.begin(), obj.data_.end());
        this.size_ = obj.size_;
      },
      assign: (args) => this._Assign_by_arguments(args),
    });
  }

  /* ---------------------------------------------------------
        ASSIGN & CLEAR
    --------------------------------------------------------- */
  /**
   * @inheritDoc
   */
  public assign(n: number, val: boolean): void;
  /**
   * @inheritDoc
   */
  public assign<
    InputIterator extends Readonly<IForwardIterator<boolean, InputIterator>>,
  >(first: InputIterator, last: InputIterator): void;

  public assign(...args: _Assign_arguments<boolean>): void {
    this._Assign_by_arguments(args);
  }

  /**
   * @inheritDoc
   */
  public clear(): void {
    this.data_ = new TreeMap();
    this.size_ = 0;
  }

  /**
   * @inheritDoc
   */
  public resize(n: number): void {
    const expansion: number = n - this.size();
    if (expansion > 0) this.insert(this.end(), expansion, false);
    else if (expansion < 0) this.erase(this.nth(n), this.end());
  }

  /**
   * Invert every boolean value in place.
   */
  public flip(): void {
    for (const entry of this.data_) entry.second = !entry.second;
  }

  /**
   * @inheritDoc
   */
  public swap(obj: VectorBoolean): void {
    [this.data_, obj.data_] = [obj.data_, this.data_];
    [this.size_, obj.size_] = [obj.size_, this.size_];
  }

  /* =========================================================
        ACCESSORS
    ========================================================= */
  protected source(): VectorBoolean {
    return this;
  }

  /**
   * @inheritDoc
   */
  public size(): number {
    return this.size_;
  }

  protected _At(index: number): boolean {
    // FIND THE NEAREST NODE OF LEFT
    const it: TreeMap.Iterator<number, boolean> = this._Find_node(index);
    return it.second; // RETURNS
  }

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
   * @inheritDoc
   */
  public nth(index: number): VectorBoolean.Iterator {
    return new VectorBoolean.Iterator(this as VectorBoolean, index);
  }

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
   * @inheritDoc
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
   * @inheritDoc
   */
  public push_back(val: boolean): void {
    const it: TreeMap.ReverseIterator<number, boolean> = this.data_.rbegin();
    const index: number = this.size_++;

    val = !!val; // SIFT

    // EMPLACE OR NOT
    if (this.data_.empty() || it.second !== val) this.data_.emplace(index, val);
  }

  protected _Pop_back(): void {
    const it: TreeMap.ReverseIterator<number, boolean> = this.data_.rbegin();
    const index: number = --this.size_;

    // ERASE OR NOT
    if (it.first === index) this.data_.erase(it.base().prev());
  }

  /* ---------------------------------------------------------
        INSERT
    --------------------------------------------------------- */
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
 * Iterator types for VectorBoolean.
 */
export namespace VectorBoolean {
  // HEAD
  /**
   * Iterator over the elements of `VectorBoolean`.
   */
  export type Iterator = ArrayIterator<boolean, VectorBoolean>;

  /**
   * Iterator for reverse traversal of `VectorBoolean`.
   */
  export type ReverseIterator = ArrayReverseIterator<boolean, VectorBoolean>;

  // BODY
  export const Iterator: typeof ArrayIterator = ArrayIterator;
  export const ReverseIterator: typeof ArrayReverseIterator =
    ArrayReverseIterator;
}
