//================================================================
/**
 * @packageDocumentation
 * @module std
 */
//================================================================
/**
 * Comparison and hashing methods that the default function objects call.
 *
 * {@link equal_to} and {@link less} call the `equals` and `less` methods of
 * their left operand, and {@link hash} the `hashCode` method of each
 * argument, when that value has the method. The tests use `instanceof`, so
 * they skip an object or method from another realm.
 *
 * @author Jeongho Nam - https://github.com/samchon
 */
export interface IComparable<T> {
  /**
   * Test whether this value is equivalent to another.
   *
   * Must be reflexive, symmetric and transitive.
   *
   * @param obj Value to compare with.
   */
  equals(obj: T): boolean;

  /**
   * Test whether this value precedes another.
   *
   * Must be a strict weak ordering.
   *
   * @param obj Value to compare with.
   */
  less(obj: T): boolean;

  /**
   * Compute the hash code for hash-based containers.
   *
   * Equivalent values must produce the same code.
   */
  hashCode(): number;
}
