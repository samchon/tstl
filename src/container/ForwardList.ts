//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { stable_sort } from "../algorithm/stable_sort";
import { IPointer } from "../functional/IPointer";
import { equal_to } from "../functional/equal_to";
import { less } from "../functional/less";
import { IListAlgorithm } from "../internal/container/linear/IListAlgorithm";
import { _Assign_arguments } from "../internal/container/linear/_Assign_arguments";
import { _Construct_linear } from "../internal/container/linear/_Construct_linear";
import { _Is_repeating } from "../internal/container/linear/_Is_repeating";
import { _Linear_arguments } from "../internal/container/linear/_Linear_arguments";
import { IClear } from "../internal/container/partial/IClear";
import { IDeque } from "../internal/container/partial/IDeque";
import { IEmpty } from "../internal/container/partial/IEmpty";
import { IFront } from "../internal/container/partial/IFront";
import { ISize } from "../internal/container/partial/ISize";
import { ErrorGenerator } from "../internal/exception/ErrorGenerator";
import { BinaryPredicator } from "../internal/functional/BinaryPredicator";
import { Comparator } from "../internal/functional/Comparator";
import { UnaryPredicator } from "../internal/functional/UnaryPredicator";
import { ForOfAdaptor } from "../internal/iterator/disposable/ForOfAdaptor";
import { Repeater } from "../internal/iterator/disposable/Repeater";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { advance } from "../iterator/advance";
import { distance } from "../iterator/distance";
import { IForwardContainer } from "../ranges/container/IForwardContainer";
import { Vector } from "./Vector";

/**
 * Singly linked list.
 *
 * Each iterator is a node, so it stays valid until its element is erased.
 * `std::forward_list` has no `size`; TSTL counts the elements, so `size`
 * takes constant time.
 *
 * Only `splice_after` checks its iterator arguments: that they belong to the
 * right list, that `pos` is not `end()`, and in the four-argument form that
 * `last` follows `first_before`, unless `pos` is or follows `first_before`.
 * An iterator of another list passed to `insert_after` or `erase_after`
 * changes that list but updates the size of this one.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class ForwardList<T>
  implements
    IForwardContainer<ForwardList.Iterator<T>>,
    IClear,
    IEmpty,
    ISize,
    IDeque<T>,
    IFront<T>,
    Iterable<T>,
    IListAlgorithm<T, ForwardList<T>>
{
  /**
   * Pointer to this list, shared by its nodes to report their source.
   *
   * `swap` exchanges the pointers and their targets, so each node reports the
   * list that now holds it.
   */
  private ptr_: IPointer<ForwardList<T>>;
  /**
   * Number of elements.
   */
  private size_: number;

  /**
   * Sentinel node before the first element.
   */
  private before_begin_: ForwardList.Iterator<T>;
  /**
   * Sentinel node after the last element, whose next node is `null`.
   */
  private end_: ForwardList.Iterator<T>;

  /* ===============================================================
        CONSTRUCTORS & SEMI-CONSTRUCTORS
            - CONSTRUCTORS
            - ASSIGN & CLEAR
    ==================================================================
        CONSTURCTORS
    --------------------------------------------------------------- */
  /**
   * Create an empty list.
   */
  public constructor();

  /**
   * Create a list holding a copy of an array.
   *
   * @param items Elements in order.
   */
  public constructor(items: T[]);

  /**
   * Create a copy of a list.
   *
   * @param obj List to copy.
   */
  public constructor(obj: ForwardList<T>);

  /**
   * Create a list of `n` copies of `val`.
   *
   * @param n Number of elements; a non-negative integer.
   * @param val Value of each element.
   */
  public constructor(n: number, val: T);

  /**
   * Create a list from the elements of `[first, last)`.
   *
   * @param first Start of the range.
   * @param last End of the range.
   */
  public constructor(
    first: Readonly<IForwardIterator<T>>,
    last: Readonly<IForwardIterator<T>>,
  );

  public constructor(...args: _Linear_arguments<T, ForwardList<T>>) {
    this.ptr_ = { value: this };

    // THE END NODE HAS NO SUCCESSOR
    this.end_ = ForwardList.Iterator.create(this.ptr_, null!);
    this.before_begin_ = ForwardList.Iterator.create(this.ptr_, this.end_);
    this.size_ = 0;

    _Construct_linear<T, ForwardList<T>>(ForwardList, args, {
      items: (items) => {
        let it: ForwardList.Iterator<T> = this.before_begin();
        for (const val of items) it = this.insert_after(it, val);
      },
      copy: (container) => this.assign(container.begin(), container.end()),
      assign: (args) => this._Insert_by_arguments(this.before_begin_, args),
    });
  }

  /* ---------------------------------------------------------------
        ASSIGN & CLEAR
    --------------------------------------------------------------- */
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
   * @template T Element type of the range. It shadows the element type of the
   * list, so the compiler does not check the two against each other.
   * @param first Start of the range.
   * @param last End of the range.
   */
  public assign<
    T,
    InputIterator extends Readonly<IForwardIterator<T, InputIterator>>,
  >(first: InputIterator, last: InputIterator): void;

  public assign(...args: _Assign_arguments<T>): void {
    this.clear();
    this._Insert_by_arguments(this.before_begin_, args);
  }

  /**
   * Erase every element.
   *
   * Takes constant time. Invalidates every iterator except `before_begin()`
   * and `end()`.
   */
  public clear(): void {
    ForwardList.Iterator._Set_next(this.before_begin_, this.end_);
    this.size_ = 0;
  }

  /* ===============================================================
        ACCESSORS
    =============================================================== */
  /**
   * Get the number of elements.
   */
  public size(): number {
    return this.size_;
  }

  /**
   * Test whether the list has no elements.
   */
  public empty(): boolean {
    return this.size_ === 0;
  }

  /**
   * Get the first element.
   *
   * C++ leaves reading an empty list undefined.
   *
   * @throws {@link OutOfRange} when the list is empty.
   */
  public front(): T;

  /**
   * Replace the first element.
   *
   * @param val New value of the first element.
   * @throws {@link OutOfRange} when the list is empty.
   */
  public front(val: T): void;

  public front(...args: [] | [val: T]): T | undefined {
    const it: ForwardList.Iterator<T> = this.begin();

    if (args.length === 0) return it.value;
    it.value = args[0];
    return undefined;
  }

  /**
   * Get the iterator before the first element.
   *
   * It has no element. As the position of `insert_after`, `erase_after` and
   * `splice_after`, it acts at the front.
   */
  public before_begin(): ForwardList.Iterator<T> {
    return this.before_begin_;
  }

  /**
   * Get the iterator to the first element.
   *
   * @returns An iterator to the first element, or `end()` when the list is
   * empty.
   */
  public begin(): ForwardList.Iterator<T> {
    return this.before_begin_.next();
  }

  /**
   * Get the past-the-end iterator.
   */
  public end(): ForwardList.Iterator<T> {
    return this.end_;
  }

  /**
   * Get a native iterator over the elements, for `for...of`.
   *
   * @returns An iterator yielding the elements in order.
   */
  public [Symbol.iterator](): IterableIterator<T> {
    return new ForOfAdaptor(this.begin(), this.end());
  }

  /* ===============================================================
        ELEMENTS I/O
            - INSERT
            - ERASE
    ==================================================================
        INSERT
    --------------------------------------------------------------- */
  /**
   * Insert an element at the front.
   *
   * @param val Element to insert.
   */
  public push_front(val: T): void {
    this.insert_after(this.before_begin_, val);
  }

  /**
   * Insert an element after `pos`.
   *
   * Invalidates no iterator.
   *
   * @param pos Position to insert after: `before_begin()` or an iterator to an
   * element of this list, not checked.
   * @param val Element to insert.
   * @returns An iterator to the inserted element.
   */
  public insert_after(
    pos: ForwardList.Iterator<T>,
    val: T,
  ): ForwardList.Iterator<T>;

  /**
   * Insert `n` copies of `val` after `pos`.
   *
   * Invalidates no iterator.
   *
   * @param pos Position to insert after: `before_begin()` or an iterator to an
   * element of this list, not checked.
   * @param n Number of copies; a non-negative integer.
   * @param val Element to insert.
   * @returns An iterator to the last inserted element, or `pos` when `n` is 0.
   */
  public insert_after(
    pos: ForwardList.Iterator<T>,
    n: number,
    val: T,
  ): ForwardList.Iterator<T>;

  /**
   * Insert the elements of `[first, last)` after `pos`.
   *
   * Invalidates no iterator. When reading the range throws, the list is left
   * unchanged.
   *
   * @template T Element type of the range. It shadows the element type of the
   * list, so the compiler does not check the two against each other.
   * @param pos Position to insert after: `before_begin()` or an iterator to an
   * element of this list, not checked.
   * @param first Start of the range.
   * @param last End of the range.
   * @returns An iterator to the last inserted element, or `pos` when the range
   * is empty.
   */
  public insert_after<
    T,
    InputIterator extends Readonly<IForwardIterator<T, InputIterator>>,
  >(
    pos: ForwardList.Iterator<T>,
    first: InputIterator,
    last: InputIterator,
  ): ForwardList.Iterator<T>;

  public insert_after(
    pos: ForwardList.Iterator<T>,
    ...args: [val: T] | _Assign_arguments<T>
  ): ForwardList.Iterator<T> {
    if (args.length === 1)
      return this._Insert_by_repeating_val(pos, 1, args[0]);
    else return this._Insert_by_arguments(pos, args);
  }

  /**
   * Insert after `pos` by the arguments of an `assign` overload.
   *
   * @param pos Position to insert after.
   * @param args Arguments of the overload.
   * @returns An iterator to the last inserted element, or `pos` when nothing
   * is inserted.
   * @internal
   */
  private _Insert_by_arguments(
    pos: ForwardList.Iterator<T>,
    args: _Assign_arguments<T>,
  ): ForwardList.Iterator<T> {
    return _Is_repeating(args)
      ? this._Insert_by_repeating_val(pos, args[0], args[1])
      : this._Insert_by_range(pos, args[0], args[1]);
  }

  /**
   * Insert `n` copies of `val` after `pos`.
   *
   * @param pos Position to insert after.
   * @param n Number of copies; a non-negative integer.
   * @param val Element to insert.
   * @returns An iterator to the last inserted element, or `pos` when `n` is 0.
   */
  private _Insert_by_repeating_val(
    pos: ForwardList.Iterator<T>,
    n: number,
    val: T,
  ): ForwardList.Iterator<T> {
    const first: Repeater<T> = new Repeater(0, val);
    const last: Repeater<T> = new Repeater(n);

    return this._Insert_by_range(pos, first, last);
  }

  /**
   * Insert the elements of `[first, last)` after `pos`.
   *
   * Links the new nodes only after reading the whole range, so a throwing
   * range leaves the list unchanged.
   *
   * @param pos Position to insert after.
   * @param first Start of the range.
   * @param last End of the range.
   * @returns An iterator to the last inserted element, or `pos` when the range
   * is empty.
   */
  private _Insert_by_range<
    InputIterator extends Readonly<IForwardIterator<T, InputIterator>>,
  >(
    pos: ForwardList.Iterator<T>,
    first: InputIterator,
    last: InputIterator,
  ): ForwardList.Iterator<T> {
    const nodes: ForwardList.Iterator<T>[] = [];
    let count: number = 0;

    for (; !first.equals(last); first = first.next()) {
      const node: ForwardList.Iterator<T> = ForwardList.Iterator.create(
        this.ptr_,
        null!,
        first.value,
      );
      nodes.push(node);

      ++count;
    }
    if (count === 0) return pos;

    for (let i: number = 0; i < count - 1; ++i)
      ForwardList.Iterator._Set_next(nodes[i], nodes[i + 1]);
    ForwardList.Iterator._Set_next(nodes[nodes.length - 1], pos.next());
    ForwardList.Iterator._Set_next(pos, nodes[0]);

    this.size_ += count;
    return nodes[nodes.length - 1];
  }

  /* ---------------------------------------------------------------
        ERASE
    --------------------------------------------------------------- */
  /**
   * Erase the first element.
   *
   * Invalidates the iterators to the erased element. Popping an empty list
   * throws a native `TypeError`, where the other TSTL sequences throw
   * {@link OutOfRange} and C++ leaves it undefined.
   */
  public pop_front(): void {
    this.erase_after(this.before_begin());
  }

  /**
   * Erase the element after `it`.
   *
   * Invalidates the iterators to the erased element. When no element follows
   * `it`, it throws a native `TypeError`.
   *
   * @param it Position before the element to erase: `before_begin()` or an
   * iterator to an element of this list, not checked.
   * @returns An iterator to the element that followed the erased one, or
   * `end()` when the erased element was the last.
   */
  public erase_after(it: ForwardList.Iterator<T>): ForwardList.Iterator<T>;

  /**
   * Erase the elements in `(first, last)`.
   *
   * Invalidates the iterators to the erased elements.
   *
   * @param first Position before the range: `before_begin()` or an iterator to
   * an element of this list, not checked.
   * @param last End of the range, after `first`.
   * @returns The iterator `last`.
   */
  public erase_after(
    first: ForwardList.Iterator<T>,
    last: ForwardList.Iterator<T>,
  ): ForwardList.Iterator<T>;

  public erase_after(
    first: ForwardList.Iterator<T>,
    last: ForwardList.Iterator<T> = advance(first, 2),
  ): ForwardList.Iterator<T> {
    // SHRINK SIZE
    this.size_ -= Math.max(0, distance(first, last) - 1);

    // RE-CONNECT
    ForwardList.Iterator._Set_next(first, last);
    return last;
  }

  /* ===============================================================
        ALGORITHMS
            - UNIQUE & REMOVE(_IF)
            - MERGE & SPLICE
            - SORT
    ==================================================================
        UNIQUE & REMOVE(_IF)
    --------------------------------------------------------------- */
  /**
   * Erase all but the first element of each run of equal elements.
   *
   * `binary_pred` receives a retained element and then the element after it,
   * the reverse of the order the C++ standard states. Invalidates the
   * iterators to the erased elements. C++20 returns the number of erased
   * elements; TSTL returns nothing.
   *
   * @param binary_pred Equivalence relation: returns `true` when the arguments
   * are equal. Defaults to {@link equal_to}.
   */
  public unique(binary_pred: BinaryPredicator<T> = equal_to): void {
    let it: ForwardList.Iterator<T> = this.begin();
    while (!it.equals(this.end())) {
      const next_it: ForwardList.Iterator<T> = it.next();
      if (next_it.equals(this.end())) break;

      if (binary_pred(it.value, next_it.value)) this.erase_after(it);
      else it = next_it;
    }
  }

  /**
   * Erase the elements equal to `val`.
   *
   * Elements compare by {@link equal_to}. Invalidates the iterators to the
   * erased elements. C++20 returns the number of erased elements; TSTL
   * returns nothing.
   *
   * @param val Value to erase.
   */
  public remove(val: T): void {
    return this.remove_if((elem) => equal_to(elem, val));
  }

  /**
   * Erase the elements that satisfy `pred`.
   *
   * Invalidates the iterators to the erased elements. C++20 returns the number
   * of erased elements; TSTL returns nothing.
   *
   * @param pred Predicate: returns `true` for an element to erase.
   */
  public remove_if(pred: UnaryPredicator<T>): void {
    let it: ForwardList.Iterator<T> = this.before_begin();
    let next: ForwardList.Iterator<T> = it.next();
    while (!next.equals(this.end())) {
      if (pred(next.value)) next = this.erase_after(it);
      else {
        it = next;
        next = it.next();
      }
    }
  }

  /* ---------------------------------------------------------------
        MERGE & SPLICE
    --------------------------------------------------------------- */
  /**
   * Move the elements of `from` into this list, merging two sorted lists.
   *
   * Both lists must be sorted by `comp`. The merge is stable: of equivalent
   * elements, those of this list come first. Empties `from`, and the
   * iterators to the moved elements designate them in this list. Merging a
   * list with itself does nothing.
   *
   * @param from List to move the elements from.
   * @param comp Strict weak ordering: returns `true` when the first argument
   * precedes the second. Defaults to {@link less}.
   */
  public merge(from: ForwardList<T>, comp: Comparator<T> = less): void {
    if (this === from) return;

    let it: ForwardList.Iterator<T> = this.before_begin();
    while (!from.empty()) {
      const value: T = from.begin().value;
      while (!it.next().equals(this.end()) && !comp(value, it.next().value))
        it = it.next();

      this.splice_after(it, from, from.before_begin());
    }
  }

  /**
   * Move all elements of `from` after `pos`.
   *
   * Empties `from`, and the iterators to the moved elements designate them in
   * this list. Splicing a list into itself does nothing, where C++ leaves it
   * undefined.
   *
   * @param pos Position to insert after: `before_begin()` or an iterator to an
   * element of this list.
   * @param from List to move the elements from.
   * @throws {@link InvalidArgument} when `pos` belongs to another list.
   * @throws {@link OutOfRange} when `pos` is `end()`.
   */
  public splice_after(pos: ForwardList.Iterator<T>, from: ForwardList<T>): void;

  /**
   * Move the element after `before` in `from` to after `pos`.
   *
   * The iterators to the moved element designate it in this list. Does nothing
   * when `pos` is `before` or the moved element. It also does nothing when
   * `before` is the last element or the `before_begin()` of an empty `from`,
   * where C++ leaves both undefined. When `before` is the `end()` of any list,
   * it throws a native `TypeError`.
   *
   * @param pos Position to insert after: `before_begin()` or an iterator to an
   * element of this list.
   * @param from List that owns the element.
   * @param before Position before the element to move.
   * @throws {@link InvalidArgument} when `pos` belongs to another list, or when
   * `before` belongs to a list other than `from` and is not its `end()`.
   * @throws {@link OutOfRange} when `pos` is `end()`.
   */
  public splice_after(
    pos: ForwardList.Iterator<T>,
    from: ForwardList<T>,
    before: ForwardList.Iterator<T>,
  ): void;

  /**
   * Move the elements of `(first_before, last)` in `from` to after `pos`.
   *
   * The iterators to the moved elements designate them in this list. Does
   * nothing when the range is empty or `pos` is `first_before`. It also does
   * nothing when `pos` is inside the range, where C++ leaves it undefined. When
   * `first_before` is `from.end()`, it throws a native `TypeError`.
   *
   * @param pos Position to insert after: `before_begin()` or an iterator to an
   * element of this list.
   * @param from List that owns the range.
   * @param first_before Position before the first element to move.
   * @param last End of the range.
   * @throws {@link InvalidArgument} when `pos` belongs to another list, or
   * `first_before` or `last` does not belong to `from`.
   * @throws {@link OutOfRange} when `pos` is `end()`, or when `last` does not
   * follow `first_before` while `pos` neither is nor follows `first_before`.
   */
  public splice_after(
    pos: ForwardList.Iterator<T>,
    from: ForwardList<T>,
    first_before: ForwardList.Iterator<T>,
    last: ForwardList.Iterator<T>,
  ): void;

  public splice_after(
    pos: ForwardList.Iterator<T>,
    from: ForwardList<T>,
    first_before: ForwardList.Iterator<T> | undefined = undefined,
    last?: ForwardList.Iterator<T>,
  ): void {
    if (pos.source() !== this)
      throw ErrorGenerator.not_my_iterator(this, "splice_after");
    if (pos.equals(this.end_)) throw ErrorGenerator.iterator_end_value(this);
    if (first_before === undefined) {
      first_before = from.before_begin();
      last = from.end();
    } else if (last === undefined) last = first_before.next().next();
    if (last === null) last = from.end();
    if (first_before.source() !== from || last.source() !== from)
      throw ErrorGenerator.not_my_iterator(from, "splice_after");

    const first: ForwardList.Iterator<T> = first_before.next();
    if (first.equals(last) || pos.equals(first_before)) return;

    let tail: ForwardList.Iterator<T> = first;
    let count: number = 1;
    while (!tail.equals(last)) {
      if (tail.equals(pos)) return;
      if (tail.equals(from.end_)) throw ErrorGenerator.iterator_end_value(from);
      if (tail.next().equals(last)) break;
      tail = tail.next();
      ++count;
    }

    const after: ForwardList.Iterator<T> = pos.next();
    ForwardList.Iterator._Set_next(first_before, last);
    ForwardList.Iterator._Set_next(pos, first);
    ForwardList.Iterator._Set_next(tail, after);
    if (from !== this) {
      for (
        let it: ForwardList.Iterator<T> = first;
        !it.equals(after);
        it = it.next()
      )
        ForwardList.Iterator._Set_source_ptr(it, this.ptr_);
      this.size_ += count;
      from.size_ -= count;
    }
  }

  /* ---------------------------------------------------------------
        SORT
    --------------------------------------------------------------- */
  /**
   * Sort the elements stably by relinking their nodes.
   *
   * Iterators keep designating the same elements. Takes `O(N log N)`
   * comparisons.
   *
   * @param comp Strict weak ordering: returns `true` when the first argument
   * precedes the second. Defaults to {@link less}.
   */
  public sort(comp: Comparator<T> = less): void {
    const nodes: Vector<ForwardList.Iterator<T>> = new Vector();
    for (
      let it: ForwardList.Iterator<T> = this.begin();
      !it.equals(this.end_);
      it = it.next()
    )
      nodes.push_back(it);
    stable_sort(nodes.begin(), nodes.end(), (a, b) => comp(a.value, b.value));

    let previous: ForwardList.Iterator<T> = this.before_begin_;
    for (const node of nodes) {
      ForwardList.Iterator._Set_next(previous, node);
      previous = node;
    }
    ForwardList.Iterator._Set_next(previous, this.end_);
  }

  /**
   * Reverse the order of the elements by relinking their nodes.
   *
   * Iterators keep designating the same elements.
   */
  public reverse(): void {
    let previous: ForwardList.Iterator<T> = this.end_;
    for (
      let it: ForwardList.Iterator<T> = this.begin();
      !it.equals(this.end_);

    ) {
      const next: ForwardList.Iterator<T> = it.next();
      ForwardList.Iterator._Set_next(it, previous);
      previous = it;
      it = next;
    }
    ForwardList.Iterator._Set_next(this.before_begin_, previous);
  }

  /* ---------------------------------------------------------------
        UTILITIES
    --------------------------------------------------------------- */
  /**
   * Exchange the elements of this list and `obj`.
   *
   * Takes constant time. Iterators keep designating the same elements, which
   * then belong to the other list.
   *
   * @param obj List to exchange the elements with.
   */
  public swap(obj: ForwardList<T>): void {
    // SIZE AND NODES
    [this.size_, obj.size_] = [obj.size_, this.size_];
    [this.before_begin_, obj.before_begin_] = [
      obj.before_begin_,
      this.before_begin_,
    ];
    [this.end_, obj.end_] = [obj.end_, this.end_];

    // POINTER OF THE SOURCE
    [this.ptr_, obj.ptr_] = [obj.ptr_, this.ptr_];
    [this.ptr_.value, obj.ptr_.value] = [obj.ptr_.value, this.ptr_.value];
  }

  /**
   * Copy the elements into a new array in traversal order.
   */
  public toJSON(): Array<T> {
    const ret: T[] = [];
    for (const elem of this) ret.push(elem);

    return ret;
  }
}

/**
 * Iterator type of {@link ForwardList}.
 */
export namespace ForwardList {
  /**
   * Forward iterator of {@link ForwardList}.
   *
   * Each iterator is a node of the list. It stays valid until its element is
   * erased, including across `splice_after`, `merge`, `sort`, `reverse` and
   * `swap`.
   *
   * @author Jeongho Nam - https://github.com/samchon
   */
  export class Iterator<T> implements IForwardIterator<T, Iterator<T>> {
    /**
     * Pointer to the list that owns this node.
     */
    private source_ptr_: IPointer<ForwardList<T>>;
    /**
     * Next node, or `null` for `end()`.
     */
    private next_: Iterator<T>;
    /**
     * Stored element, or `undefined` for `before_begin()` and `end()`.
     */
    private value_: T | undefined;

    /* ---------------------------------------------------------------
            CONSTRUCTORS
        --------------------------------------------------------------- */
    /**
     * Create a node.
     *
     * @param source Pointer to the owner list.
     * @param next Next node.
     * @param value Stored element; omitted for `before_begin()` and `end()`.
     */
    private constructor(
      source: IPointer<ForwardList<T>>,
      next: Iterator<T>,
      value?: T,
    ) {
      this.source_ptr_ = source;
      this.next_ = next;

      this.value_ = value;
    }

    /**
     * Create a node.
     *
     * @param source Pointer to the owner list.
     * @param next Next node.
     * @param value Stored element; omitted for `before_begin()` and `end()`.
     * @returns The new node.
     * @internal
     */
    public static create<T>(
      source: IPointer<ForwardList<T>>,
      next: Iterator<T>,
      value?: T,
    ): Iterator<T> {
      return new Iterator(source, next, value);
    }

    /* ---------------------------------------------------------------
            ACCESSORS
        --------------------------------------------------------------- */
    /**
     * Get the list that owns this iterator.
     */
    public source(): ForwardList<T> {
      return this.source_ptr_.value;
    }

    /**
     * Get the element of this node.
     *
     * C++ leaves dereferencing `end()` or `before_begin()` undefined.
     *
     * @throws {@link OutOfRange} when this iterator is `end()` or
     * `before_begin()`.
     */
    public get value(): T {
      this._Try_value();
      return this.value_!;
    }

    /**
     * Replace the element of this node.
     *
     * @param val New value of the element.
     * @throws {@link OutOfRange} when this iterator is `end()` or
     * `before_begin()`.
     */
    public set value(val: T) {
      this._Try_value();
      this.value_ = val;
    }

    /**
     * Check that this iterator designates an element.
     *
     * Only an iterator storing `undefined` is compared with `end()` and
     * `before_begin()`.
     *
     * @throws {@link OutOfRange} when this iterator is `end()` or
     * `before_begin()`.
     */
    private _Try_value(): void {
      if (this.value_ === undefined) {
        const source: ForwardList<T> = this.source();

        if (this.equals(source.end()))
          throw ErrorGenerator.iterator_end_value(source);
        else if (this.equals(source.before_begin()))
          throw ErrorGenerator.iterator_end_value(source, "before_begin");
      }
    }

    /* ---------------------------------------------------------
            MOVERS
        --------------------------------------------------------- */
    /**
     * Get the iterator to the next element.
     *
     * @returns The next iterator: `end()` after the last element, or `null`
     * after `end()`.
     */
    public next(): Iterator<T> {
      return this.next_;
    }

    /**
     * Test whether both iterators are the same node.
     *
     * @param obj Iterator to compare with.
     */
    public equals(obj: Iterator<T>): boolean {
      return this === obj;
    }

    /**
     * Link `next` after `it`.
     *
     * @param it Node to change.
     * @param next Node to follow `it`.
     * @internal
     */
    public static _Set_next<T>(it: Iterator<T>, next: Iterator<T>): void {
      it.next_ = next;
    }

    /**
     * Set the pointer to the list that owns `it`.
     *
     * @param it Node to change.
     * @param ptr Pointer to the new owner list.
     * @internal
     */
    public static _Set_source_ptr<T>(
      it: Iterator<T>,
      ptr: IPointer<ForwardList<T>>,
    ): void {
      it.source_ptr_ = ptr;
    }
  }
}
