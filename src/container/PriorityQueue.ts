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
import { IForwardIterator } from "../iterator/IForwardIterator";
import { Vector } from "./Vector";

/**
 * Container adaptor whose top is the greatest element under its comparator.
 *
 * The elements form a heap in a {@link Vector}, which cannot be replaced;
 * `std::priority_queue` takes the underlying container as a template argument.
 * With the default {@link less}, the top is the largest element.
 *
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
   * Create an empty priority queue.
   *
   * @param comp Strict weak ordering: returns `true` when the first argument
   * precedes the second. Defaults to {@link less}. An explicit `undefined`
   * also orders by {@link less}, but `value_comp()` then returns `undefined`.
   */
  public constructor(comp?: Comparator<T>);

  /**
   * Create a copy of another priority queue.
   *
   * The copy uses the comparator of `obj`.
   *
   * @param obj Priority queue to copy the elements from.
   */
  public constructor(obj: PriorityQueue<T>);

  /**
   * Create a priority queue from the elements of `[first, last)`.
   *
   * @param first Start of the range.
   * @param last End of the range.
   * @param comp Strict weak ordering: returns `true` when the first argument
   * precedes the second. Defaults to {@link less}. An explicit `undefined`
   * also orders by {@link less}, but `value_comp()` then returns `undefined`.
   */
  public constructor(
    first: Readonly<IForwardIterator<T>>,
    last: Readonly<IForwardIterator<T>>,
    comp?: Comparator<T>,
  );

  public constructor(...args: any[]) {
    super(new Vector());

    // AN EXPLICIT undefined COMPARATOR IS KEPT, AND value_comp() RETURNS IT
    if (args.length === 1 && args[0] instanceof PriorityQueue) {
      const obj: PriorityQueue<T> = args[0];
      this.comp_ = obj.comp_;
      this.source_.assign(obj.source_.begin(), obj.source_.end());
    } else if (
      args.length >= 2 &&
      typeof args[0].next === "function" &&
      typeof args[1].next === "function"
    ) {
      const first: Readonly<IForwardIterator<T>> = args[0];
      const last: Readonly<IForwardIterator<T>> = args[1];
      this.comp_ = args.length === 3 ? args[2] : less;
      this.source_.assign(first, last);

      // make_heap() ORDERS BY less WHEN comp_ IS undefined
      make_heap(this.source_.begin(), this.source_.end(), this.comp_);
    } else this.comp_ = args.length === 1 ? args[0] : less;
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
   * Each insertion takes amortized logarithmic time.
   * `std::priority_queue::push` takes one element and returns nothing.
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
