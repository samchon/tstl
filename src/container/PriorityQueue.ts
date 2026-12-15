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
 * Container adaptor whose top is the greatest element under its comparator.
 *
 * The elements form a heap in a {@link Vector}, which cannot be replaced;
 * `std::priority_queue` takes the underlying container as a template argument.
 * With the default {@link less}, the top is the largest element.
 *
 * @template T Element type.
 * @author Jeongho Nam - https://github.com/samchon
 */
export class PriorityQueue<T> extends AdaptorContainer<
  T,
  Vector<T>,
  PriorityQueue<T>
> {
  /**
   * Strict weak ordering that arranges the heap.
   */
  private comp_: Comparator<T>;

  /* ---------------------------------------------------------
        CONSTURCTORS
    --------------------------------------------------------- */
  /**
   * Construct an empty priority queue.
   *
   * @param comp Strict weak ordering: returns `true` when the first argument
   * precedes the second. Defaults to {@link less}.
   */
  public constructor(comp?: Comparator<T>);

  /**
   * Construct a copy of another priority queue.
   *
   * The copy uses the comparator of `obj`.
   *
   * @param obj Priority queue to copy the elements from.
   */
  public constructor(obj: PriorityQueue<T>);

  /**
   * Construct a priority queue from the elements of `[first, last)`.
   *
   * Takes time linear in the length of the range.
   *
   * @param first Start of the range.
   * @param last End of the range.
   * @param comp Strict weak ordering: returns `true` when the first argument
   * precedes the second. Defaults to {@link less}.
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
   * Get the comparator.
   *
   * `std::priority_queue` has no such member.
   *
   * @returns The strict weak ordering that arranges the heap.
   */
  public value_comp(): Comparator<T> {
    return this.comp_;
  }

  /**
   * Get the top element, which is the greatest under the comparator.
   *
   * The queue must be nonempty. This is not checked: an empty queue gives
   * `undefined`.
   *
   * @returns The top element.
   */
  public top(): T {
    return this.source_.front();
  }

  /* ---------------------------------------------------------
        ELEMENTS I/O
    --------------------------------------------------------- */
  /**
   * Insert the elements in argument order.
   *
   * Each insertion takes logarithmic time. `std::priority_queue::push` takes
   * one element and returns nothing.
   *
   * @param elems Elements to insert.
   * @returns The number of elements after the insertion.
   */
  public push(...elems: T[]): number {
    for (const elem of elems) {
      this.source_.push_back(elem);
      push_heap(this.source_.begin(), this.source_.end(), this.comp_);
    }
    return this.size();
  }

  /**
   * Erase the top element.
   *
   * Takes logarithmic time. C++ leaves popping an empty queue undefined.
   *
   * @throws {@link OutOfRange} when the queue is empty.
   */
  public pop(): void {
    pop_heap(this.source_.begin(), this.source_.end(), this.comp_);
    this.source_.pop_back();
  }

  /**
   * Exchange the elements and the comparators with another priority queue.
   *
   * @param obj Priority queue to exchange with.
   */
  public swap(obj: PriorityQueue<T>): void {
    super.swap(obj);
    [this.comp_, obj.comp_] = [obj.comp_, this.comp_];
  }
}

/**
 * Arguments of the {@link PriorityQueue} constructor overloads.
 */
type _Arguments<T> =
  | [comp?: Comparator<T>]
  | [obj: PriorityQueue<T>]
  | [
      first: Readonly<IForwardIterator<T>>,
      last: Readonly<IForwardIterator<T>>,
      comp?: Comparator<T>,
    ];

/**
 * Test whether the arguments select the copy constructor.
 *
 * @param args Constructor arguments.
 * @returns Whether `args` is one {@link PriorityQueue}.
 */
function _Is_copy<T>(args: _Arguments<T>): args is [obj: PriorityQueue<T>] {
  return args.length === 1 && args[0] instanceof PriorityQueue;
}

/**
 * Test whether the arguments select the range constructor.
 *
 * @param args Constructor arguments.
 * @returns Whether the first two arguments are iterators.
 */
function _Is_range<T>(
  args: _Arguments<T>,
): args is [
  first: Readonly<IForwardIterator<T>>,
  last: Readonly<IForwardIterator<T>>,
  comp?: Comparator<T>,
] {
  return args.length >= 2 && _Is_iterator(args[0]) && _Is_iterator(args[1]);
}
