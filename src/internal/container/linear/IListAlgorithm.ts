//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { BinaryPredicator } from "../../functional/BinaryPredicator";
import { Comparator } from "../../functional/Comparator";
import { UnaryPredicator } from "../../functional/UnaryPredicator";

/**
 * Operations that the linked lists perform by relinking their nodes.
 *
 * @template Source Implementing list type.
 */
export interface IListAlgorithm<T, Source> {
  /* ---------------------------------------------------------
        UNIQUE & REMOVE
    --------------------------------------------------------- */
  /**
   * Erase all but the first element of each run of equal elements.
   *
   * Invalidates the iterators to the erased elements. C++20 returns the number
   * of erased elements; TSTL returns nothing.
   *
   * @param binary_pred Equivalence relation: returns `true` when the arguments
   * are equal. Defaults to {@link equal_to}.
   */
  unique(binary_pred?: BinaryPredicator<T>): void;

  /**
   * Erase the elements equal to `val`.
   *
   * Elements compare by {@link equal_to}. Invalidates the iterators to the
   * erased elements. C++20 returns the number of erased elements; TSTL
   * returns nothing.
   *
   * @param val Value to erase.
   */
  remove(val: T): void;

  /**
   * Erase the elements that satisfy `pred`.
   *
   * Invalidates the iterators to the erased elements. C++20 returns the number
   * of erased elements; TSTL returns nothing.
   *
   * @param pred Predicate: returns `true` for an element to erase.
   */
  remove_if(pred: UnaryPredicator<T>): void;

  /* ---------------------------------------------------------
        SEQUENCE
    --------------------------------------------------------- */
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
  merge(from: Source, comp?: Comparator<T>): void;

  /**
   * Sort the elements stably by relinking their nodes.
   *
   * Iterators keep designating the same elements. Takes `O(N log N)`
   * comparisons.
   *
   * @param comp Strict weak ordering: returns `true` when the first argument
   * precedes the second. Defaults to {@link less}.
   */
  sort(comp?: Comparator<T>): void;

  /**
   * Reverse the order of the elements by relinking their nodes.
   *
   * Iterators keep designating the same elements.
   */
  reverse(): void;

  /**
   * Exchange the elements of this list and `obj`.
   *
   * Takes constant time. Iterators keep designating the same elements, which
   * then belong to the other list.
   *
   * @param obj List to exchange the elements with.
   */
  swap(obj: Source): void;
}
