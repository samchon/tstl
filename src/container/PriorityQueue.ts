//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { make_heap } from "../algorithm/make_heap";
import { pop_heap } from "../algorithm/pop_heap";
import { push_heap } from "../algorithm/push_heap";
import { less } from "../functional/less";
import { AdaptorContainer } from "../internal/container/linear/AdaptorContainer";
import { Comparator } from "../internal/functional/Comparator";
import { _Is_iterator } from "../internal/iterator/_Is_iterator";
import { IForwardIterator } from "../iterator/IForwardIterator";
import { Vector } from "./Vector";

/**
 * Priority queue whose top is the greatest element under its comparator.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class PriorityQueue<T> extends AdaptorContainer<
  T,
  Vector<T>,
  PriorityQueue<T>
> {
  private comp_: Comparator<T>;

  /* ---------------------------------------------------------
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty PriorityQueue.
   *
   * @param comp Strict ordering predicate. Return `true` when the first
   * argument precedes the second. Defaults to {@link less}.
   */
  public constructor(comp?: Comparator<T>);

  /**
   * Create a PriorityQueue from an existing instance.
   *
   * @param obj Source object to copy.
   */
  public constructor(obj: PriorityQueue<T>);

  /**
   * Create a PriorityQueue from the elements in `[first, last)`.
   *
   * @param first Start of the input range.
   * @param last Exclusive end of the input range.
   * @param comp Strict ordering predicate. Return `true` when the first
   * argument precedes the second. Defaults to {@link less}.
   */
  public constructor(
    first: Readonly<IForwardIterator<T>>,
    last: Readonly<IForwardIterator<T>>,
    comp?: Comparator<T>,
  );

  public constructor(...args: _Arguments<T>) {
    super(new Vector());

    // AN UNDEFINED COMPARATOR TAKES THE DEFAULT
    if (_Is_copy(args)) {
      const [obj]: [obj: PriorityQueue<T>] = args;
      this.comp_ = obj.comp_;
      this.source_.assign(obj.source_.begin(), obj.source_.end());
    } else if (_Is_range(args)) {
      const [first, last, comp = less]: [
        first: Readonly<IForwardIterator<T>>,
        last: Readonly<IForwardIterator<T>>,
        comp?: Comparator<T>,
      ] = args;
      this.comp_ = comp;
      this.source_.assign(first, last);
      make_heap(this.source_.begin(), this.source_.end(), comp);
    } else {
      const [comp = less]: [comp?: Comparator<T>] = args;
      this.comp_ = comp;
    }
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get the ordering predicate used by the priority queue.
   */
  public value_comp(): Comparator<T> {
    return this.comp_;
  }

  /**
   * Read the top element of the nonempty queue, which has the highest priority
   * under the comparator.
   */
  public top(): T {
    return this.source_.front();
  }

  /* ---------------------------------------------------------
        ELEMENTS I/O
    --------------------------------------------------------- */
  /**
   * Insert each element into the heap in argument order, preserving the
   * priority order.
   *
   * @param elems Elements to insert.
   * @returns The size after inserting.
   */
  public push(...elems: T[]): number {
    for (const elem of elems) {
      this.source_.push_back(elem);
      push_heap(this.source_.begin(), this.source_.end(), this.comp_);
    }
    return this.size();
  }

  /**
   * @inheritDoc
   */
  public pop(): void {
    pop_heap(this.source_.begin(), this.source_.end(), this.comp_);
    this.source_.pop_back();
  }

  /**
   * @inheritDoc
   */
  public swap(obj: PriorityQueue<T>): void {
    super.swap(obj);
    [this.comp_, obj.comp_] = [obj.comp_, this.comp_];
  }
}

type _Arguments<T> =
  | [comp?: Comparator<T>]
  | [obj: PriorityQueue<T>]
  | [
      first: Readonly<IForwardIterator<T>>,
      last: Readonly<IForwardIterator<T>>,
      comp?: Comparator<T>,
    ];

function _Is_copy<T>(args: _Arguments<T>): args is [obj: PriorityQueue<T>] {
  return args.length === 1 && args[0] instanceof PriorityQueue;
}

function _Is_range<T>(
  args: _Arguments<T>,
): args is [
  first: Readonly<IForwardIterator<T>>,
  last: Readonly<IForwardIterator<T>>,
  comp?: Comparator<T>,
] {
  return args.length >= 2 && _Is_iterator(args[0]) && _Is_iterator(args[1]);
}
