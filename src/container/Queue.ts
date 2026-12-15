//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { AdaptorContainer } from "../internal/container/linear/AdaptorContainer";
import { List } from "./List";

/**
 * First-in, first-out container adaptor.
 *
 * `push` appends at the back and `pop` erases from the front. The elements are
 * stored in a {@link List}, which cannot be replaced; `std::queue` takes the
 * underlying container as a template argument and defaults to `std::deque`.
 *
 * @template T Element type.
 * @author Jeongho Nam - https://github.com/samchon
 */
export class Queue<T> extends AdaptorContainer<T, List<T>, Queue<T>> {
  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Construct an empty queue.
   */
  public constructor();

  /**
   * Construct a copy of another queue.
   *
   * @param obj Queue to copy the elements from.
   */
  public constructor(obj: Queue<T>);

  public constructor(obj?: Queue<T>) {
    super(new List());

    if (obj !== undefined)
      this.source_.assign(obj.source_.begin(), obj.source_.end());
  }

  /* ---------------------------------------------------------
        ACCESSORS
    --------------------------------------------------------- */
  /**
   * Get the front element, which the next `pop` erases.
   *
   * C++ leaves accessing an empty queue undefined.
   *
   * @returns The earliest pushed element still in the queue.
   * @throws {@link OutOfRange} when the queue is empty.
   */
  public front(): T {
    return this.source_.front();
  }

  /**
   * Get the back element.
   *
   * C++ leaves accessing an empty queue undefined.
   *
   * @returns The most recently pushed element.
   * @throws {@link OutOfRange} when the queue is empty.
   */
  public back(): T {
    return this.source_.back();
  }

  /**
   * Erase the front element.
   *
   * C++ leaves popping an empty queue undefined.
   *
   * @throws {@link OutOfRange} when the queue is empty.
   */
  public pop(): void {
    this.source_.pop_front();
  }
}
