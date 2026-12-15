//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IPushFront } from "./IPushFront";

/**
 * Sequence that can insert and erase at its front.
 */
export interface IDeque<T> extends IPushFront<T> {
  /**
   * Erase the first element.
   *
   * The container must be nonempty. Invalidates the iterators to the erased
   * element.
   */
  pop_front(): void;
}
