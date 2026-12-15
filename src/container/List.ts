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
import { _Construct_linear } from "../internal/container/linear/_Construct_linear";
import { _Linear_arguments } from "../internal/container/linear/_Linear_arguments";
import { ErrorGenerator } from "../internal/exception/ErrorGenerator";
import { BinaryPredicator } from "../internal/functional/BinaryPredicator";
import { Comparator } from "../internal/functional/Comparator";
import { UnaryPredicator } from "../internal/functional/UnaryPredicator";
import { ListIterator } from "../internal/iterator/ListIterator";
import { ReverseIterator as ReverseIteratorBase } from "../internal/iterator/ReverseIterator";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { Vector } from "./Vector";

/**
 * Doubly linked sequence. In-place list operations can relink its nodes
 * without replacing their iterators.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class List<T>
  extends ListContainer<T, List<T>, List.Iterator<T>, List.ReverseIterator<T>>
  implements
    IDequeContainer<T, List<T>, List.Iterator<T>, List.ReverseIterator<T>>,
    IListAlgorithm<T, List<T>>
{
  private ptr_: IPointer<List<T>>;

  /* ---------------------------------------------------------
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty List.
   */
  public constructor();

  /**
   * Initialize a List from the supplied arguments.
   *
   * @param items Initial elements in traversal order.
   */
  public constructor(items: Array<T>);

  /**
   * Create a List from an existing instance.
   *
   * @param obj Source object to copy.
   */
  public constructor(obj: List<T>);

  /**
   * Create a List with `size` copies of `val`.
   *
   * @param size Number of initial elements.
   * @param val Value assigned to each element.
   */
  public constructor(size: number, val: T);

  /**
   * Create a List from the elements in `[first, last)`.
   *
   * @param first Start of the input range.
   * @param last Exclusive end of the input range.
   */
  public constructor(
    first: Readonly<IForwardIterator<T>>,
    last: Readonly<IForwardIterator<T>>,
  );

  public constructor(...args: _Linear_arguments<T, List<T>>) {
    super();

    // DECLARE SOURCE POINTER
    this.ptr_ = { value: this };
    List.Iterator._Set_source_ptr(this.end_, this.ptr_);

    _Construct_linear<T, List<T>>(List, args, {
      items: (items) => this.push(...items),
      copy: (container) => this.assign(container.begin(), container.end()),
      assign: (args) => this._Assign_by_arguments(args),
    });
  }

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
   * @inheritDoc
   */
  public front(): T;

  /**
   * @inheritDoc
   */
  public front(val: T): void;

  public front(...args: [] | [val: T]): T | undefined {
    if (args.length === 0) return this.begin_.value;
    this.begin_.value = args[0];
    return undefined;
  }

  /**
   * @inheritDoc
   */
  public back(): T;

  /**
   * @inheritDoc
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
   * @inheritDoc
   */
  public unique(binary_pred: BinaryPredicator<T> = equal_to): void {
    let it: List.Iterator<T> = this.begin().next();

    while (!it.equals(this.end())) {
      if (binary_pred(it.value, it.prev().value)) it = this.erase(it);
      else it = it.next();
    }
  }

  /**
   * @inheritDoc
   */
  public remove(val: T): void {
    return this.remove_if((elem) => equal_to(elem, val));
  }

  /**
   * @inheritDoc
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
   * @inheritDoc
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
   * Move all nodes from a separate list before `pos`, emptying the source.
   * Moving from this same list has no effect. Iterators to moved nodes
   * retain their elements. Updating their ownership takes linear time in
   * the number of nodes moved.
   *
   * @param pos Iterator into this list, including `end()`.
   * @param from Source list whose elements are moved.
   */
  public splice(pos: List.Iterator<T>, from: List<T>): void;

  /**
   * Move the element at `it` before `pos`, preserving its iterator. Within
   * the same list, inserting before the element or its successor leaves the
   * list unchanged.
   *
   * @param pos Destination position before which to insert.
   * @param from Source list whose elements are moved.
   * @param it Iterator to the node to move.
   */
  public splice(
    pos: List.Iterator<T>,
    from: List<T>,
    it: List.Iterator<T>,
  ): void;

  /**
   * Move the nodes in `[first, last)` before `pos`, preserving their iterators.
   * Within the same list, a destination in that range or at `last` leaves the
   * order unchanged. This implementation scans the range before relinking it.
   *
   * @param pos Iterator into this list, including `end()`.
   * @param from Source list whose elements are moved.
   * @param first Start of a valid range in `from`.
   * @param last Exclusive end of that range.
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
    if (first.equals(last) || pos.equals(last)) return;

    let count: number = 0;
    for (let it: List.Iterator<T> = first; !it.equals(last); it = it.next()) {
      if (it.equals(pos)) return;
      if (it.equals(obj.end_)) throw ErrorGenerator.iterator_end_value(obj);
      ++count;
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

    if (obj !== this) {
      for (let it: List.Iterator<T> = first; !it.equals(pos); it = it.next())
        List.Iterator._Set_source_ptr(it, this.ptr_);
      this._Transfer_size(obj, count);
    }
    this.begin_ = this.end_.next();
    obj.begin_ = obj.end_.next();
  }

  /* ---------------------------------------------------------
        SORT & SWAP
    --------------------------------------------------------- */
  /**
   * @inheritDoc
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
   * @inheritDoc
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
   * @inheritDoc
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
 * Iterator types for List.
 */
export namespace List {
  /**
   * Iterator over the elements of `List`.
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
    private source_ptr_: IPointer<List<T>>;

    /* ---------------------------------------------------------------
            CONSTRUCTORS
        --------------------------------------------------------------- */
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
     * @inheritDoc
     */
    public reverse(): ReverseIterator<T> {
      return new ReverseIterator(this);
    }

    /**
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
     * @inheritDoc
     */
    public source(): List<T> {
      return this.source_ptr_.value;
    }

    /**
     * @inheritDoc
     */
    public get value(): T {
      this._Try_value();
      return this.value_;
    }

    /**
     * @inheritDoc
     */
    public set value(val: T) {
      this._Try_value();
      this.value_ = val;
    }

    /* ---------------------------------------------------------------
            COMPARISON
        --------------------------------------------------------------- */
    public equals(obj: Iterator<T>): boolean {
      return this === obj;
    }
  }

  /**
   * Iterator for reverse traversal of `List`.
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
    protected _Create_neighbor(base: Iterator<T>): ReverseIterator<T> {
      return new ReverseIterator<T>(base);
    }

    /* ---------------------------------------------------------
            ACCESSORS
        --------------------------------------------------------- */
    /**
     * @inheritDoc
     */
    public get value(): T {
      return this.base_.value;
    }

    /**
     * @inheritDoc
     */
    public set value(val: T) {
      this.base_.value = val;
    }
  }
}
