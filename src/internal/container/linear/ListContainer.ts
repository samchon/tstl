//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { Container } from "../../../base/container/Container";
import { IContainer } from "../../../base/container/IContainer";
import { IForwardIterator } from "../../../iterator/IForwardIterator";
import { advance } from "../../../iterator/advance";
import { ErrorGenerator } from "../../exception/ErrorGenerator";
import { ListIterator } from "../../iterator/ListIterator";
import { ReverseIterator } from "../../iterator/ReverseIterator";
import { NativeArrayIterator } from "../../iterator/disposable/NativeArrayIterator";
import { Repeater } from "../../iterator/disposable/Repeater";
import { ILinearContainerBase } from "./ILinearContainerBase";
import { _Assign_arguments } from "./_Assign_arguments";
import { _Is_repeating } from "./_Is_repeating";

/**
 * Base class of the doubly linked lists.
 *
 * Each iterator is a node. Insertion invalidates no iterator. Erasure
 * invalidates the iterators to the erased elements, and `insert` and `erase`
 * throw {@link InvalidArgument} for such an iterator, except as the `last` of
 * `erase`. `clear` and `assign` leave the iterators they invalidate unmarked,
 * so this check misses them: inserting or erasing through such an iterator
 * corrupts the list without an error, leaving `size()` and the elements in
 * disagreement.
 *
 * @template SourceT Container type that the iterators report as their source.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export abstract class ListContainer<
    T,
    SourceT extends IContainer<T, SourceT, IteratorT, ReverseIteratorT, T>,
    IteratorT extends ListIterator<T, SourceT, IteratorT, ReverseIteratorT, T>,
    ReverseIteratorT extends ReverseIterator<
      T,
      SourceT,
      IteratorT,
      ReverseIteratorT,
      T
    >,
  >
  extends Container<T, SourceT, IteratorT, ReverseIteratorT, T>
  implements ILinearContainerBase<T, SourceT, IteratorT, ReverseIteratorT, T>
{
  /**
   * Number of elements.
   */
  private size_!: number;

  /**
   * Node of the first element, or `end_` when the list is empty.
   */
  protected begin_!: IteratorT;
  /**
   * Sentinel node past the last element.
   *
   * Its next node is the first element and its previous node is the last.
   */
  protected end_: IteratorT;

  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty list with a new sentinel node.
   */
  protected constructor() {
    super();

    // INIT MEMBERS
    this.end_ = this._Create_iterator(null!, null!);
    this.clear();
  }

  /**
   * Create a node between two nodes, without linking the neighbors to it.
   *
   * @param prev Preceding node.
   * @param next Following node.
   * @param val Element of the node; omitted for the sentinel node.
   * @returns The new node.
   */
  protected abstract _Create_iterator(
    prev: IteratorT,
    next: IteratorT,
    val?: T,
  ): IteratorT;

  /**
   * Replace the elements with `n` copies of `val`.
   *
   * Invalidates the iterators to the replaced elements.
   *
   * @param n Number of elements; a non-negative integer.
   * @param val Value of each element.
   */
  public assign(n: number, val: T): void;

  /**
   * Replace the elements with those of the range `[first, last)`.
   *
   * Invalidates the iterators to the replaced elements.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  public assign<
    InputIterator extends Readonly<IForwardIterator<T, InputIterator>>,
  >(first: InputIterator, last: InputIterator): void;

  public assign(...args: _Assign_arguments<T>): void {
    this._Assign_by_arguments(args);
  }

  /**
   * Replace the elements by the arguments of an `assign` overload.
   *
   * @param args Arguments of the overload.
   * @internal
   */
  protected _Assign_by_arguments(args: _Assign_arguments<T>): void {
    this.clear();
    this._Insert_by_arguments(this.end(), args);
  }

  /**
   * Erase every element.
   *
   * Takes constant time. Invalidates every iterator except `end()`.
   */
  public clear(): void {
    // DISCONNECT NODES
    ListIterator._Set_prev(this.end_, this.end_);
    ListIterator._Set_next(this.end_, this.end_);

    // RE-SIZE -> 0
    this.begin_ = this.end_;
    this.size_ = 0;
  }

  /**
   * Change the number of elements to `n`.
   *
   * Shrinking erases elements from the back. Growing appends `undefined`,
   * where C++ appends value-initialized elements. Invalidates the iterators to
   * the erased elements.
   *
   * @param n New number of elements; a non-negative integer.
   */
  public resize(n: number): void {
    const expansion: number = n - this.size();
    if (expansion > 0) this.insert(this.end(), expansion, undefined!);
    else if (expansion < 0) {
      // ADVANCE() MOVES THE GIVEN ITERATOR, WHOSE VALUE TYPE IT CANNOT DERIVE
      const first: IteratorT = advance<IForwardIterator<T, IteratorT>>(
        this.end(),
        expansion,
      ) as IteratorT;
      this.erase(first, this.end());
    }
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get the iterator to the first element.
   *
   * @returns An iterator to the first element, or `end()` when the list is
   * empty.
   */
  public begin(): IteratorT {
    return this.begin_;
  }

  /**
   * Get the past-the-end iterator.
   */
  public end(): IteratorT {
    return this.end_;
  }

  /**
   * Get the number of elements.
   */
  public size(): number {
    return this.size_;
  }

  /* =========================================================
        ELEMENTS I/O
            - PUSH & POP
            - INSERT
            - ERASE
            - POST-PROCESS
    ============================================================
        PUSH & POP
    --------------------------------------------------------- */
  /**
   * Insert an element at the front.
   *
   * @param val Element to insert.
   */
  public push_front(val: T): void {
    this.insert(this.begin_, val);
  }

  /**
   * Append an element at the back.
   *
   * @param val Element to append.
   */
  public push_back(val: T): void {
    this.insert(this.end_, val);
  }

  /**
   * Erase the first element.
   *
   * C++ leaves popping an empty list undefined. Invalidates the iterators to
   * the erased element.
   *
   * @throws {@link OutOfRange} when the list is empty.
   */
  public pop_front(): void {
    if (this.empty())
      throw ErrorGenerator.empty(this.end_.source(), "pop_front");

    this.erase(this.begin_);
  }

  /**
   * Erase the last element.
   *
   * C++ leaves popping an empty list undefined. Invalidates the iterators to
   * the erased element.
   *
   * @throws {@link OutOfRange} when the list is empty.
   */
  public pop_back(): void {
    if (this.empty())
      throw ErrorGenerator.empty(this.end_.source(), "pop_back");

    this.erase(this.end_.prev());
  }

  /* ---------------------------------------------------------
        INSERT
    --------------------------------------------------------- */
  /**
   * Append the elements in argument order.
   *
   * C++ containers have no `push`: TSTL adds it after `Array.prototype.push`.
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
   * Insert an element before `position`.
   *
   * Invalidates no iterator.
   *
   * @param position Position to insert before.
   * @param val Element to insert.
   * @returns An iterator to the inserted element.
   * @throws {@link InvalidArgument} when `position` belongs to another
   * container or was erased.
   */
  public insert(position: IteratorT, val: T): IteratorT;
  /**
   * Insert `size` copies of `val` before `position`.
   *
   * Invalidates no iterator.
   *
   * @param position Position to insert before.
   * @param size Number of copies; a non-negative integer.
   * @param val Element to insert.
   * @returns An iterator to the first inserted element, or `position` when
   * `size` is 0.
   * @throws {@link InvalidArgument} when `position` belongs to another
   * container or was erased.
   */
  public insert(position: IteratorT, size: number, val: T): IteratorT;
  /**
   * Insert the elements of `[begin, end)` before `position`.
   *
   * Invalidates no iterator. When reading the range throws, the list is left
   * unchanged.
   *
   * @param position Position to insert before.
   * @param begin Start of the range.
   * @param end End of the range.
   * @returns An iterator to the first inserted element, or `position` when the
   * range is empty.
   * @throws {@link InvalidArgument} when `position` belongs to another
   * container or was erased.
   */
  public insert<
    InputIterator extends Readonly<IForwardIterator<T, InputIterator>>,
  >(position: IteratorT, begin: InputIterator, end: InputIterator): IteratorT;

  public insert(
    pos: IteratorT,
    ...args: [val: T] | _Assign_arguments<T>
  ): IteratorT {
    // VALIDATION
    if (pos.source() !== this.end_.source())
      throw ErrorGenerator.not_my_iterator(this.end_.source(), "insert");
    else if (pos.erased_ === true)
      throw ErrorGenerator.erased_iterator(this.end_.source(), "insert");

    // BRANCHES
    if (args.length === 1)
      return this._Insert_by_repeating_val(pos, 1, args[0]);
    else return this._Insert_by_arguments(pos, args);
  }

  /**
   * Insert before `pos` by the arguments of an `assign` overload.
   *
   * @param pos Position to insert before.
   * @param args Arguments of the overload.
   * @returns An iterator to the first inserted element, or `pos` when nothing
   * is inserted.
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

  /**
   * Insert `n` copies of `val` before `position`.
   *
   * @param position Position to insert before.
   * @param n Number of copies; a non-negative integer.
   * @param val Element to insert.
   * @returns An iterator to the first inserted element, or `position` when `n`
   * is 0.
   */
  private _Insert_by_repeating_val(
    position: IteratorT,
    n: number,
    val: T,
  ): IteratorT {
    const first: Repeater<T> = new Repeater(0, val);
    const last: Repeater<T> = new Repeater(n);

    return this._Insert_by_range(position, first, last);
  }

  /**
   * Insert the elements of `[begin, end)` before `position`.
   *
   * Does not check `position`. Links the new nodes only after reading the
   * whole range, so a throwing range leaves the list unchanged.
   *
   * @param position Position to insert before.
   * @param begin Start of the range.
   * @param end End of the range.
   * @returns An iterator to the first inserted element, or `position` when the
   * range is empty.
   */
  protected _Insert_by_range<
    InputIterator extends Readonly<IForwardIterator<T, InputIterator>>,
  >(position: IteratorT, begin: InputIterator, end: InputIterator): IteratorT {
    // CHAIN THE NEW NODES APART, SO A THROWING INPUT LEAVES NO EFFECT
    const before: IteratorT = position.prev();
    let first: IteratorT = position;
    let last: IteratorT = before;
    let size: number = 0;

    for (let it: InputIterator = begin; !it.equals(end); it = it.next()) {
      const item: IteratorT = this._Create_iterator(last, null!, it.value);
      if (size === 0) first = item;
      else ListIterator._Set_next(last, item);
      last = item;
      ++size;
    }
    if (size === 0) return position;

    // LINK THE CHAIN BETWEEN BEFORE AND POSITION
    ListIterator._Set_next(before, first);
    ListIterator._Set_next(last, position);
    ListIterator._Set_prev(position, last);
    if (position.equals(this.begin_)) this.begin_ = first;

    this.size_ += size;
    return first;
  }

  /* ---------------------------------------------------------
        ERASE
    --------------------------------------------------------- */
  /**
   * Erase the element at `position`.
   *
   * Erasing `end()` erases nothing, where C++ leaves it undefined. Invalidates
   * the iterators to the erased element.
   *
   * @param position Iterator to the element to erase.
   * @returns `end()` when `position` is `end()`. Otherwise, an iterator to the
   * element that followed the erased one, or `end()` when the erased element
   * was the last.
   * @throws {@link InvalidArgument} when `position` belongs to another
   * container or was erased.
   */
  public erase(position: IteratorT): IteratorT;
  /**
   * Erase the elements in `[first, last)`.
   *
   * A `first` equal to `end()` erases nothing, where C++ leaves a `last` other
   * than `end()` undefined. Only `first` is checked: `last` must be reachable
   * from `first` without passing `end()`. Invalidates the iterators to the
   * erased elements.
   *
   * @param first Start of the range.
   * @param last End of the range.
   * @returns The iterator `last`, or `end()` when `first` is `end()`.
   * @throws {@link InvalidArgument} when `first` belongs to another container
   * or was erased.
   */
  public erase(first: IteratorT, last: IteratorT): IteratorT;
  public erase(first: IteratorT, last: IteratorT = first.next()): IteratorT {
    return this._Erase_by_range(first, last);
  }

  /**
   * Erase the elements in `[first, last)`, checking only `first`.
   *
   * @param first Start of the range.
   * @param last End of the range, reachable from `first` without passing
   * `end()`.
   * @returns The iterator `last`, or `end()` when `first` is `end()`.
   * @throws {@link InvalidArgument} when `first` belongs to another container
   * or was erased.
   */
  protected _Erase_by_range(first: IteratorT, last: IteratorT): IteratorT {
    // VALIDATION
    if (first.source() !== this.end_.source())
      throw ErrorGenerator.not_my_iterator(this.end_.source(), "erase");
    else if (first.erased_ === true)
      throw ErrorGenerator.erased_iterator(this.end_.source(), "erase");
    else if (first.equals(this.end_)) return this.end_;

    // FIND PREV AND NEXT
    const prev: IteratorT = first.prev();

    // SHRINK
    ListIterator._Set_next(prev, last);
    ListIterator._Set_prev(last, prev);

    for (let it: IteratorT = first; !it.equals(last); it = it.next()) {
      it.erased_ = true;
      --this.size_;
    }
    if (first.equals(this.begin_)) this.begin_ = last;

    return last;
  }

  /**
   * Move `count` from the size of `source` to the size of this list.
   *
   * Called after nodes were relinked from `source` to this list.
   *
   * @param source List that the nodes left.
   * @param count Number of moved nodes.
   * @internal
   */
  protected _Transfer_size(
    source: ListContainer<T, SourceT, IteratorT, ReverseIteratorT>,
    count: number,
  ): void {
    this.size_ += count;
    source.size_ -= count;
  }

  /* ---------------------------------------------------------
        SWAP
    --------------------------------------------------------- */
  /**
   * Exchange the elements of this list and `obj`.
   *
   * Takes constant time. Iterators keep designating the same elements.
   *
   * @param obj List to exchange the elements with.
   */
  public swap(obj: SourceT): void {
    // ONLY A LIST IS ITS OWN SOURCE AND SWAPPED, AS AN ASSOCIATIVE CONTAINER
    // SWAPS ITS ELEMENT LISTS WHOLE, BUT A TYPE PARAMETER CANNOT STATE THAT
    const other: SourceT & this = obj as SourceT & this;
    [this.begin_, other.begin_] = [other.begin_, this.begin_];
    [this.end_, other.end_] = [other.end_, this.end_];
    [this.size_, other.size_] = [other.size_, this.size_];
  }
}
