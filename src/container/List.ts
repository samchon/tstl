//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { stable_sort } from "../algorithm/stable_sort";
import { IDequeContainer } from "../base/container/IDequeContainer";
import { IPointer } from "../functional/IPointer";
import { equal_to } from "../functional/equal_to";
import { less } from "../functional/less";
import { IListAlgorithm } from "../internal/container/linear/IListAlgorithm";
import { ListContainer } from "../internal/container/linear/ListContainer";
import { ErrorGenerator } from "../internal/exception/ErrorGenerator";
import { BinaryPredicator } from "../internal/functional/BinaryPredicator";
import { Comparator } from "../internal/functional/Comparator";
import { UnaryPredicator } from "../internal/functional/UnaryPredicator";
import { _Is_array } from "../internal/functional/_Is_array";
import { ListIterator } from "../internal/iterator/ListIterator";
import { ReverseIterator as ReverseIteratorBase } from "../internal/iterator/ReverseIterator";
import { NativeArrayIterator } from "../internal/iterator/disposable/NativeArrayIterator";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { Vector } from "./Vector";

/**
 * Doubly linked list.
 *
 * Each iterator is a node. Insertion invalidates no iterator. `splice`,
 * `merge`, `sort` and `reverse` relink nodes, and `swap` exchanges the nodes of
 * the two lists, so iterators keep designating the same elements. Erasure
 * invalidates the iterators to the erased elements, and `insert`, `erase` and
 * `splice` throw {@link InvalidArgument} for such an iterator, except as the
 * `last` of `erase`. `clear` and `assign` leave the iterators they invalidate
 * unmarked, so this check misses them: inserting or erasing through such an
 * iterator corrupts the list without an error, leaving `size()` and the
 * elements in disagreement. Splicing through one can corrupt either list, throw
 * {@link OutOfRange} or never return.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class List<T>
  extends ListContainer<T, List<T>, List.Iterator<T>, List.ReverseIterator<T>>
  implements
    IDequeContainer<T, List<T>, List.Iterator<T>, List.ReverseIterator<T>>,
    IListAlgorithm<T, List<T>>
{
  /**
   * Pointer to this list, shared by its nodes to report their source.
   *
   * `swap` exchanges the pointers and their targets, so each node reports the
   * list that now holds it.
   */
  private ptr_: IPointer<List<T>>;

  /* ---------------------------------------------------------
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty list.
   */
  public constructor();

  /**
   * Create a list holding a copy of an array.
   *
   * Passes the elements to `push` as call arguments, or to `assign` as a range
   * when they number more than 32,768.
   *
   * @param items Elements in order.
   */
  public constructor(items: Array<T>);

  /**
   * Create a copy of a list.
   *
   * @param obj List to copy.
   */
  public constructor(obj: List<T>);

  /**
   * Create a list of `size` copies of `val`.
   *
   * @param size Number of elements; a non-negative integer.
   * @param val Value of each element.
   */
  public constructor(size: number, val: T);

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

  public constructor(...args: any[]) {
    //----
    // DEFAULT CONFIGURATIONS
    //----
    // INHERITS
    super();

    // DECLARE SOURCE POINTER
    this.ptr_ = { value: this };
    List.Iterator._Set_source_ptr(this.end_, this.ptr_);

    //----
    // BRANCHES
    //----
    if (args.length === 0) {
      // DEFAULT CONSTRUCTOR
    } else if (args.length === 1 && _Is_array(args[0])) {
      // INITIALIZER CONSTRUCTOR, WHICH ADMITS AN ARRAY OF ANOTHER REALM
      const array: Array<T> = args[0];
      // push() SPREADS ITS ITEMS AS CALL ARGUMENTS, WHICH OVERFLOWS THE STACK
      // FOR A LARGE ARRAY: assign() THE ARRAY AS A RANGE INSTEAD
      if (array.length <= MAX_PUSH_ARGUMENTS) this.push(...array);
      else
        this.assign(
          new NativeArrayIterator(array, 0),
          new NativeArrayIterator(array, array.length),
        );
    } else if (args.length === 1 && args[0] instanceof List) {
      // COPY CONSTRUCTOR
      const container: List<T> = args[0];
      this.assign(container.begin(), container.end());
    } else if (args.length === 2) {
      // ASSIGN CONSTRUCTOR
      this.assign(args[0], args[1]);
    }
  }

  /**
   * Create a node of this list between two nodes.
   *
   * The neighbors are not linked to the new node.
   *
   * @param prev Preceding node.
   * @param next Following node.
   * @param val Element of the node.
   * @returns The new node.
   */
  protected _Create_iterator(
    prev: List.Iterator<T>,
    next: List.Iterator<T>,
    val: T,
  ): List.Iterator<T> {
    return List.Iterator.create(this.ptr_, prev, next, val);
  }

  /* ---------------------------------------------------------------
        DEQUE ACCESSORS
    --------------------------------------------------------------- */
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
    if (args.length === 0) return this.begin_.value;
    this.begin_.value = args[0];
    return undefined;
  }

  /**
   * Get the last element.
   *
   * C++ leaves reading an empty list undefined.
   *
   * @throws {@link OutOfRange} when the list is empty.
   */
  public back(): T;

  /**
   * Replace the last element.
   *
   * @param val New value of the last element.
   * @throws {@link OutOfRange} when the list is empty.
   */
  public back(val: T): void;

  public back(...args: [] | [val: T]): T | undefined {
    const it: List.Iterator<T> = this.end().prev();
    if (args.length === 0) return it.value;
    it.value = args[0];
    return undefined;
  }

  /* ===============================================================
        ALGORITHMS
            - UNIQUE & REMOVE(_IF)
            - MERGE & SPLICE
            - SORT & SWAP
    ==================================================================
        UNIQUE & REMOVE(_IF)
    --------------------------------------------------------------- */
  /**
   * Erase all but the first element of each run of equal elements.
   *
   * `binary_pred` receives each element and then the retained element before
   * it, the order the C++ standard states. Invalidates the iterators to the
   * erased elements. C++20 returns the number of erased elements; TSTL returns
   * nothing.
   *
   * @param binary_pred Equivalence relation: returns `true` when the arguments
   * are equal. Defaults to {@link equal_to}.
   */
  public unique(binary_pred: BinaryPredicator<T> = equal_to): void {
    let it: List.Iterator<T> = this.begin().next();

    while (!it.equals(this.end())) {
      if (binary_pred(it.value, it.prev().value)) it = this.erase(it);
      else it = it.next();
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
    let it: List.Iterator<T> = this.begin();

    while (!it.equals(this.end())) {
      if (pred(it.value)) it = this.erase(it);
      else it = it.next();
    }
  }

  /* ---------------------------------------------------------
        MERGE & SPLICE
    --------------------------------------------------------- */
  /**
   * Move the elements of `source` into this list, merging two sorted lists.
   *
   * Both lists must be sorted by `comp`. The merge is stable: of equivalent
   * elements, those of this list come first. Empties `source`, and the
   * iterators to the moved elements designate them in this list. Merging a
   * list with itself does nothing.
   *
   * Performs at most `size() + source.size() - 1` comparisons.
   *
   * @param source List to move the elements from.
   * @param comp Strict weak ordering: returns `true` when the first argument
   * precedes the second. Defaults to {@link less}.
   */
  public merge(source: List<T>, comp: Comparator<T> = less): void {
    if (this === source) return;

    let it: List.Iterator<T> = this.begin();
    while (!source.empty()) {
      const first: List.Iterator<T> = source.begin();
      while (!it.equals(this.end()) && !comp(first.value, it.value))
        it = it.next();

      this.splice(it, source, first);
    }
  }

  /**
   * Move every element of `from` before `pos`.
   *
   * Takes time linear in `from.size()`, where `std::list::splice` takes
   * constant time, as each moved node records its new list. Iterators to the
   * moved elements designate them in this list. Splicing a list into itself
   * does nothing, where C++ leaves it undefined.
   *
   * @param pos Position to insert before.
   * @param from List to move the elements from.
   * @throws {@link InvalidArgument} when `pos` belongs to another list or was
   * erased.
   */
  public splice(pos: List.Iterator<T>, from: List<T>): void;

  /**
   * Move the element at `it` of `from` before `pos`.
   *
   * The iterator `it` keeps designating the element. Moving an element before
   * itself or before its successor does nothing. An `it` equal to `end()` also
   * does nothing when `from` is empty, or when `from` is this list and `pos` is
   * its `begin()` or `end()`, where C++ leaves it undefined.
   *
   * @param pos Position to insert before.
   * @param from List holding the element.
   * @param it Iterator to the element to move.
   * @throws {@link InvalidArgument} when `pos` belongs to another list or was
   * erased, or when `it` does not belong to `from` or was erased.
   * @throws {@link OutOfRange} when `it` is the `end()` of a nonempty `from`,
   * unless `from` is this list and `pos` is its `begin()` or `end()`.
   */
  public splice(
    pos: List.Iterator<T>,
    from: List<T>,
    it: List.Iterator<T>,
  ): void;

  /**
   * Move the elements in `[first, last)` of `from` before `pos`.
   *
   * Takes constant time within one list, and otherwise time linear in the length
   * of the range. Iterators to the moved elements keep designating them. Within
   * one list, it does nothing when `pos` equals `first` or `last` or the range
   * is the whole list. Otherwise the behavior is undefined there when `pos` lies
   * inside the range or `last` is not reachable from `first`.
   *
   * @param pos Position to insert before.
   * @param from List holding the range.
   * @param first Start of the range.
   * @param last End of the range.
   * @throws {@link InvalidArgument} when `pos` belongs to another list or was
   * erased, or when `first` or `last` does not belong to `from` or was erased.
   * @throws {@link OutOfRange} when `first` is `from.end()` and `pos` is neither
   * `first` nor `last`, or when `last` is not reachable from `first` in another
   * list.
   */
  public splice(
    pos: List.Iterator<T>,
    from: List<T>,
    first: List.Iterator<T>,
    last: List.Iterator<T>,
  ): void;

  public splice(
    pos: List.Iterator<T>,
    obj: List<T>,
    first?: List.Iterator<T>,
    last?: List.Iterator<T>,
  ): void {
    if (first === undefined) {
      first = obj.begin();
      last = obj.end();
    } else if (last === undefined) last = first.next();

    if (pos.source() !== this)
      throw ErrorGenerator.not_my_iterator(this, "splice");
    if (pos.erased_ === true)
      throw ErrorGenerator.erased_iterator(this, "splice");
    if (first.source() !== obj || last.source() !== obj)
      throw ErrorGenerator.not_my_iterator(obj, "splice");
    if (first.erased_ === true || last.erased_ === true)
      throw ErrorGenerator.erased_iterator(obj, "splice");
    if (first.equals(last) || pos.equals(last) || pos.equals(first)) return;
    if (first.equals(obj.end_)) throw ErrorGenerator.iterator_end_value(obj);

    if (obj === this) {
      // EVERY OTHER POSITION LIES INSIDE THE WHOLE LIST
      if (first.equals(this.begin_) && last.equals(this.end_)) return;
    } else {
      const count: number = _Count(first, last, obj);
      for (let it: List.Iterator<T> = first; !it.equals(last); it = it.next())
        List.Iterator._Set_source_ptr(it, this.ptr_);
      this._Transfer_size(obj, count);
    }

    const before_first: List.Iterator<T> = first.prev();
    const tail: List.Iterator<T> = last.prev();
    const before_pos: List.Iterator<T> = pos.prev();
    List.Iterator._Set_next(before_first, last);
    List.Iterator._Set_prev(last, before_first);
    List.Iterator._Set_next(before_pos, first);
    List.Iterator._Set_prev(first, before_pos);
    List.Iterator._Set_next(tail, pos);
    List.Iterator._Set_prev(pos, tail);

    this.begin_ = this.end_.next();
    obj.begin_ = obj.end_.next();
  }

  /* ---------------------------------------------------------
        SORT & SWAP
    --------------------------------------------------------- */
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
    const nodes: Vector<List.Iterator<T>> = new Vector();
    for (
      let it: List.Iterator<T> = this.begin_;
      !it.equals(this.end_);
      it = it.next()
    )
      nodes.push_back(it);
    stable_sort(nodes.begin(), nodes.end(), (a, b) => comp(a.value, b.value));

    let previous: List.Iterator<T> = this.end_;
    for (const node of nodes) {
      List.Iterator._Set_next(previous, node);
      List.Iterator._Set_prev(node, previous);
      previous = node;
    }
    List.Iterator._Set_next(previous, this.end_);
    List.Iterator._Set_prev(this.end_, previous);
    this.begin_ = this.end_.next();
  }

  /**
   * Reverse the order of the elements by relinking their nodes.
   *
   * Iterators keep designating the same elements.
   */
  public reverse(): void {
    const begin: List.Iterator<T> = this.end_.prev();
    const prev_of_end: List.Iterator<T> = this.begin();

    for (let it: List.Iterator<T> = this.begin(); !it.equals(this.end()); ) {
      const prev: List.Iterator<T> = it.prev();
      const next: List.Iterator<T> = it.next();

      List.Iterator._Set_prev(it, next);
      List.Iterator._Set_next(it, prev);

      it = next;
    }

    // ADJUST THE BEGIN AND END
    this.begin_ = begin; // THE NEW BEGIN
    List.Iterator._Set_prev(this.end_, prev_of_end);
    List.Iterator._Set_next(this.end_, begin);
  }

  /**
   * Exchange the elements of this list and `obj`.
   *
   * Takes constant time. Iterators keep designating the same elements, which
   * then belong to the other list.
   *
   * @param obj List to exchange the elements with.
   */
  public swap(obj: List<T>): void {
    // CHANGE CONTENTS
    super.swap(obj);

    // CHANGE ITERATORS' SOURCES
    [this.ptr_, obj.ptr_] = [obj.ptr_, this.ptr_];
    [this.ptr_.value, obj.ptr_.value] = [obj.ptr_.value, this.ptr_.value];
  }
}

/**
 * Iterator types of {@link List}.
 */
export namespace List {
  /**
   * Bidirectional iterator of {@link List}.
   *
   * It is a node of the list, so it stays valid until its element is erased.
   *
   * @author Jeongho Nam - https://github.com/samchon
   */
  export class Iterator<T> extends ListIterator<
    T,
    List<T>,
    Iterator<T>,
    ReverseIterator<T>,
    T
  > {
    /**
     * Pointer to the list holding the node.
     */
    private source_ptr_: IPointer<List<T>>;

    /* ---------------------------------------------------------------
            CONSTRUCTORS
        --------------------------------------------------------------- */
    /**
     * Create a node between two nodes, without linking the neighbors to it.
     *
     * @param sourcePtr Pointer to the list holding the node.
     * @param prev Preceding node.
     * @param next Following node.
     * @param value Element of the node.
     */
    private constructor(
      sourcePtr: IPointer<List<T>>,
      prev: Iterator<T>,
      next: Iterator<T>,
      value: T,
    ) {
      super(prev, next, value);
      this.source_ptr_ = sourcePtr;
    }

    /**
     * Create a node between two nodes, without linking the neighbors to it.
     *
     * @param sourcePtr Pointer to the list holding the node.
     * @param prev Preceding node.
     * @param next Following node.
     * @param value Element of the node.
     * @returns The new node.
     * @internal
     */
    public static create<T>(
      sourcePtr: IPointer<List<T>>,
      prev: Iterator<T>,
      next: Iterator<T>,
      value: T,
    ): Iterator<T> {
      return new Iterator(sourcePtr, prev, next, value);
    }

    /**
     * Create the reverse iterator whose base is this iterator.
     *
     * @returns A reverse iterator to the element preceding this position.
     */
    public reverse(): ReverseIterator<T> {
      return new ReverseIterator(this);
    }

    /**
     * Set the pointer to the list holding a node.
     *
     * @param it Node to change.
     * @param ptr Pointer to the list that now holds the node.
     * @internal
     */
    public static _Set_source_ptr<T>(
      it: Iterator<T>,
      ptr: IPointer<List<T>>,
    ): void {
      it.source_ptr_ = ptr;
    }

    /* ---------------------------------------------------------------
            ACCESSORS
        --------------------------------------------------------------- */
    /**
     * Get the list holding this node.
     */
    public source(): List<T> {
      return this.source_ptr_.value;
    }

    /**
     * Get the element of this node.
     *
     * C++ leaves dereferencing `end()` undefined.
     *
     * @throws {@link OutOfRange} when this iterator is `end()`.
     */
    public get value(): T {
      this._Try_value();
      return this.value_;
    }

    /**
     * Replace the element of this node.
     *
     * @param val New value of the element.
     * @throws {@link OutOfRange} when this iterator is `end()`.
     */
    public set value(val: T) {
      this._Try_value();
      this.value_ = val;
    }

    /* ---------------------------------------------------------------
            COMPARISON
        --------------------------------------------------------------- */
    /**
     * Test whether two iterators are the same node.
     *
     * @param obj Iterator to compare with.
     */
    public equals(obj: Iterator<T>): boolean {
      return this === obj;
    }
  }

  /**
   * Bidirectional reverse iterator of {@link List}.
   *
   * @author Jeongho Nam - https://github.com/samchon
   */
  export class ReverseIterator<T> extends ReverseIteratorBase<
    T,
    List<T>,
    Iterator<T>,
    ReverseIterator<T>,
    T
  > {
    /* ---------------------------------------------------------------
            CONSTRUCTORS
        --------------------------------------------------------------- */
    /**
     * Create a reverse iterator of this type from a base iterator.
     *
     * @param base Base iterator, which follows the element to designate.
     * @returns A reverse iterator whose base is `base`.
     */
    protected _Create_neighbor(base: Iterator<T>): ReverseIterator<T> {
      return new ReverseIterator<T>(base);
    }

    /* ---------------------------------------------------------
            ACCESSORS
        --------------------------------------------------------- */
    /**
     * Get the designated element.
     *
     * @throws {@link OutOfRange} when this iterator is `rend()`.
     */
    public get value(): T {
      return this.base_.prev().value;
    }

    /**
     * Replace the designated element.
     *
     * @param val New value of the element.
     * @throws {@link OutOfRange} when this iterator is `rend()`.
     */
    public set value(val: T) {
      this.base_.prev().value = val;
    }
  }
}

/**
 * Count the elements of a range.
 *
 * @param first Start of the range.
 * @param last End of the range.
 * @param list List that holds the range.
 * @throws {@link OutOfRange} when `last` is not reachable from `first`.
 */
function _Count<T>(
  first: List.Iterator<T>,
  last: List.Iterator<T>,
  list: List<T>,
): number {
  const end: List.Iterator<T> = list.end();
  let count: number = 0;
  for (let it: List.Iterator<T> = first; !it.equals(last); it = it.next()) {
    if (it.equals(end)) throw ErrorGenerator.iterator_end_value(list);
    ++count;
  }
  return count;
}

/**
 * Largest array that the array constructor passes to `push` as call arguments.
 *
 * Engines limit the call arguments by the stack, JavaScriptCore at 65,536 and
 * V8 at about 120,000 on its default stack, so a smaller count also leaves room
 * for the stack the caller already uses.
 */
const MAX_PUSH_ARGUMENTS: number = 32_768;
