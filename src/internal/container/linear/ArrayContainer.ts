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
 * Base class of the sequence containers with indexed storage.
 *
 * Each iterator holds an index, so no mutation invalidates it: afterward, it
 * designates the element at its index, or lies at or past the end. C++ instead
 * invalidates the iterators that a mutation shifts or reallocates, and every
 * iterator of a `std::deque` on insertion and on `shrink_to_fit`, and on
 * erasure anywhere but at either end.
 *
 * @template SourceT Container type that the iterators report as their source.
 * @template ArrayT Derived container type, which the iterators index into.
 * @template ElemT Supertype of `T` that assignment from a range and `push`
 * accept.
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
   * Change the number of elements to `n`.
   *
   * Shrinking erases elements from the back. Growing appends `undefined`,
   * where C++ appends value-initialized elements. A {@link VectorBoolean}
   * appends `false`, as C++ does.
   *
   * @param n New number of elements; a non-negative integer.
   */
  public abstract resize(n: number): void;

  /**
   * Get the container that the iterators report as their source.
   */
  protected abstract source(): SourceT;

  /* =========================================================
        ACCESSORS
            - ITERATORS
            - INDEXES
    ============================================================
        ITERATORS
    --------------------------------------------------------- */
  /**
   * Get the iterator to the first element.
   *
   * @returns An iterator at index 0, which is `end()` when the container is
   * empty.
   */
  public begin(): IteratorT {
    return this.nth(0);
  }

  /**
   * Get the past-the-end iterator, at index `size()`.
   */
  public end(): IteratorT {
    return this.nth(this.size());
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
  public abstract nth(index: number): IteratorT;

  /* ---------------------------------------------------------
        INDEXES
    --------------------------------------------------------- */
  /**
   * Get the element at an index.
   *
   * @param index Zero-based index; an integer. A fractional or `NaN` index
   * passes the check, and the result of the read is not defined.
   * @returns The element at `index`.
   * @throws {@link OutOfRange} when `index` is outside `[0, size())`.
   */
  public at(index: number): T {
    this._Check_index(index, "at");
    return this._At(index);
  }
  /**
   * Read the element at an index without checking the index.
   *
   * @param index Zero-based index in `[0, size())`.
   * @returns The element at `index`.
   */
  protected abstract _At(index: number): T;

  /**
   * Read the element at an index without checking the index.
   *
   * Dereferencing an iterator reads through this method.
   *
   * @param index Zero-based index.
   * @returns The element at `index`. Outside `[0, size())`, `undefined`,
   * except that a {@link VectorBoolean} gives its last element for an index at
   * or past the end.
   * @throws {@link OutOfRange} when the container is a {@link VectorBoolean}
   * and `index` is negative or the vector is empty.
   * @internal
   */
  public _Read(index: number): T {
    return this._At(index);
  }

  /**
   * Replace the element at an index.
   *
   * C++ assigns through the reference that `at` or `operator[]` returns. TSTL
   * adds `set` instead and checks the index as `at` does.
   *
   * @param index Zero-based index; an integer. A fractional or `NaN` index
   * passes the check, and the write can add a property to the storage, as in
   * a {@link Vector}, or change another element, as in a {@link VectorBoolean}.
   * @param val New value of the element.
   * @throws {@link OutOfRange} when `index` is outside `[0, size())`.
   */
  public set(index: number, val: T): void {
    this._Check_index(index, "set");
    this._Set(index, val);
  }
  /**
   * Write the element at an index without checking the index.
   *
   * @param index Zero-based index in `[0, size())`.
   * @param val New value of the element.
   */
  protected abstract _Set(index: number, val: T): void;

  /**
   * Throw when an index is outside `[0, size())`, as `std::vector::at` does.
   *
   * @param index Zero-based index to check.
   * @param method Name of the public method, for the error message.
   * @throws {@link OutOfRange} when `index` is outside `[0, size())`.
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
   * Get the first element.
   *
   * The container must be nonempty. The read is unchecked, as in C++: an empty
   * {@link Vector} or {@link Deque} gives `undefined`.
   *
   * @throws {@link OutOfRange} when the container is an empty
   * {@link VectorBoolean}.
   */
  public front(): T;

  /**
   * Replace the first element.
   *
   * @param val New value of the first element.
   * @throws {@link OutOfRange} when the container is empty.
   */
  public front(val: T): void;

  public front(val?: T): T | undefined {
    // UNCHECKED LIKE std::vector::front(): AN EMPTY VECTOR OR DEQUE GIVES
    // undefined
    if (arguments.length === 0) return this._At(0);
    this.set(0, val!);
    return undefined;
  }

  /**
   * Get the last element.
   *
   * The container must be nonempty. The read is unchecked, as in C++: an empty
   * {@link Vector} or {@link Deque} gives `undefined`.
   *
   * @throws {@link OutOfRange} when the container is an empty
   * {@link VectorBoolean}.
   */
  public back(): T;

  /**
   * Replace the last element.
   *
   * @param val New value of the last element.
   * @throws {@link OutOfRange} when the container is empty.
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
   * Append an element at the back.
   *
   * @param val Element to append.
   */
  public abstract push_back(val: T): void;

  /**
   * Insert an element before `pos`.
   *
   * A `pos` past the end stands for `end()`, where C++ leaves it undefined.
   * Takes amortized time linear in the number of elements after `pos`, except
   * that a {@link VectorBoolean} takes time linear in one plus the number of
   * runs after `pos`, times a factor logarithmic in the number of runs.
   * Iterators at or after `pos` keep their indexes, so each then designates the
   * element at its index, or lies at or past the end.
   *
   * @param pos Position to insert before.
   * @param val Element to insert.
   * @returns An iterator to the inserted element.
   * @throws {@link InvalidArgument} when `pos` belongs to another container.
   * @throws {@link OutOfRange} when `pos` has a negative index.
   */
  public insert(pos: IteratorT, val: T): IteratorT;

  /**
   * Insert `n` copies of `val` before `pos`.
   *
   * A `pos` past the end stands for `end()`, where C++ leaves it undefined.
   * Takes amortized time linear in `n` plus the number of elements after `pos`,
   * except that a {@link VectorBoolean} inserts the copies as one run, in time
   * linear in one plus the number of runs after `pos`, times a factor
   * logarithmic in the number of runs. Iterators at or after `pos` keep their
   * indexes, so each then designates the element at its index, or lies at or
   * past the end.
   *
   * @param pos Position to insert before.
   * @param n Number of copies; a non-negative integer.
   * @param val Element to insert.
   * @returns An iterator to the first inserted element, or to the insertion
   * position when `n` is 0.
   * @throws {@link InvalidArgument} when `pos` belongs to another container.
   * @throws {@link OutOfRange} when `pos` has a negative index.
   */
  public insert(pos: IteratorT, n: number, val: T): IteratorT;

  /**
   * Insert the elements of `[first, last)` before `pos`.
   *
   * A `pos` past the end stands for `end()`, where C++ leaves it undefined.
   * Takes amortized time linear in the length of the range plus the number of
   * elements after `pos`, except that a {@link VectorBoolean} takes time linear
   * in the length of the range, plus time logarithmic in the number of runs for
   * each run of the range and each run after `pos`. Iterators at or after `pos`
   * keep their indexes, so each then designates the element at its index, or
   * lies at or past the end.
   *
   * As in C++, the range must not lie in this container: a {@link Vector} or
   * {@link Deque} inserting before an element can then insert wrong values
   * without an error.
   *
   * @param pos Position to insert before.
   * @param first Start of the range.
   * @param last End of the range.
   * @returns An iterator to the first inserted element, or to the insertion
   * position when the range is empty.
   * @throws {@link InvalidArgument} when `pos` belongs to another container.
   * @throws {@link OutOfRange} when `pos` has a negative index.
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
   * Insert before `pos` by the arguments of an `assign` overload.
   *
   * @param pos Position to insert before, in `[begin(), end()]`.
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
   * @param position Position to insert before, in `[begin(), end()]`.
   * @param n Number of copies; a non-negative integer.
   * @param val Element to insert.
   * @returns An iterator to the first inserted element, or `position` when `n`
   * is 0.
   */
  protected _Insert_by_repeating_val(
    position: IteratorT,
    n: number,
    val: T,
  ): IteratorT {
    const first: Repeater<T> = new Repeater(0, val);
    const last: Repeater<T> = new Repeater(n);

    return this._Insert_by_range(position, first, last);
  }

  /**
   * Insert the elements of `[first, last)` before `pos`.
   *
   * @param pos Position to insert before, in `[begin(), end()]`.
   * @param first Start of the range.
   * @param last End of the range.
   * @returns An iterator to the first inserted element, or to the insertion
   * position when the range is empty.
   */
  protected abstract _Insert_by_range<
    InputIterator extends Readonly<IForwardIterator<T, InputIterator>>,
  >(pos: IteratorT, first: InputIterator, last: InputIterator): IteratorT;

  /* ---------------------------------------------------------
        ERASE
    --------------------------------------------------------- */
  /**
   * Erase the last element.
   *
   * An iterator to the erased element equals `end()` afterward. C++ leaves
   * popping an empty container undefined.
   *
   * @throws {@link OutOfRange} when the container is empty.
   */
  public pop_back(): void {
    if (this.empty()) throw ErrorGenerator.empty(this.source(), "pop_back");

    this._Pop_back();
  }
  /**
   * Erase the last element of the nonempty container.
   */
  protected abstract _Pop_back(): void;

  /**
   * Erase the element at `it`.
   *
   * An `it` at or past the end erases nothing, where C++ leaves it undefined.
   * Takes time linear in the number of elements after `it`, except that a
   * {@link VectorBoolean} takes time linear in the number of runs from `it` to
   * the end, times a factor logarithmic in the number of runs. Iterators at or
   * after `it` keep their indexes, so each then designates the element at its
   * index, or lies at or past the end.
   *
   * @param it Iterator to the element to erase.
   * @returns `end()` when `it` is at or past the end. Otherwise, an iterator at
   * the index of `it`: the element that followed the erased one, or `end()`.
   * @throws {@link InvalidArgument} when `it` belongs to another container.
   * @throws {@link OutOfRange} when `it` has a negative index.
   */
  public erase(it: IteratorT): IteratorT;

  /**
   * Erase the elements in `[first, last)`.
   *
   * A `last` past the end erases to the end, and a `first` past the end erases
   * nothing, where C++ leaves both undefined. Takes time linear in the number
   * of elements from `first` to the end, except that a {@link VectorBoolean}
   * takes time linear in the number of runs from `first` to the end, times a
   * factor logarithmic in the number of runs. Iterators at or after `first`
   * keep their indexes, so each then designates the element at its index, or
   * lies at or past the end.
   *
   * @param first Start of the range.
   * @param last End of the range.
   * @returns `end()` when `first` is at or past the end. Otherwise, an
   * iterator at the index of `first`: the element that followed the erased
   * range, or `end()`.
   * @throws {@link InvalidArgument} when `first` or `last` belongs to another
   * container.
   * @throws {@link OutOfRange} when `first` has a negative index.
   * @throws {@link RangeError} when `first` has a greater index than `last`.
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

  /**
   * Erase the elements in `[first, last)` without checking the iterators.
   *
   * @param first Start of the range, with an index in `[0, size())`.
   * @param last End of the range, at or after `first`; an index past the end
   * stands for `end()`.
   * @returns An iterator at the index of `first`.
   */
  protected abstract _Erase_by_range(
    first: IteratorT,
    last: IteratorT,
  ): IteratorT;

  /**
   * Test whether `it` indexes into this container.
   *
   * @param it Iterator to test.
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
