//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { AdaptorContainer } from "../internal/container/linear/AdaptorContainer";
import { Vector } from "./Vector";

/**
 * Last-in, first-out container adaptor.
 *
 * `push` and `pop` work at the top. The elements are stored in a
 * {@link Vector}, which cannot be replaced; `std::stack` takes the underlying
 * container as a template argument and defaults to `std::deque`. So `push`
 * takes amortized constant time per element, where `std::stack::push` takes
 * constant time with the default container.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export class Stack<T> extends AdaptorContainer<T, Vector<T>, Stack<T>> {
  /* ---------------------------------------------------------
        CONSTRUCTORS
    --------------------------------------------------------- */
  /**
   * Create an empty stack.
   */
  public constructor();

  /**
   * Create a copy of another stack.
   *
   * @param obj Stack to copy the elements from.
   */
  public constructor(obj: Stack<T>);

  public constructor(obj?: Stack<T>) {
    super(new Vector());

    if (obj !== undefined)
      this.source_.assign(obj.source_.begin(), obj.source_.end());
  }

  /* ---------------------------------------------------------
        ACCESSOR
    --------------------------------------------------------- */
  /**
   * Get the top element.
   *
   * The stack must be nonempty. This is not checked: an empty stack gives
   * `undefined`.
   *
   * @returns The most recently pushed element still in the stack.
   */
  public top(): T {
    return this.source_.back();
  }

  /**
   * Erase the top element.
   *
   * C++ leaves popping an empty stack undefined.
   *
   * @throws {@link OutOfRange} when the stack is empty.
   */
  public pop(): void {
    this.source_.pop_back();
  }
}
