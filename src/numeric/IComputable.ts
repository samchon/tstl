//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { INegatable } from "./INegatable";

/**
 * Arithmetic methods that the numeric function objects call.
 *
 * {@link plus}, {@link minus}, {@link multiplies}, {@link divides},
 * {@link modules} and {@link negate} call the matching method of their first
 * argument when it has one. The method test uses `instanceof`, so they skip a
 * method from another realm.
 *
 * @template Param Type of the right operand.
 * @template Ret Type of each result.
 */
export interface IComputable<Param, Ret = Param> extends INegatable<Ret> {
  /**
   * Add `val` to this value.
   *
   * @param val Right operand.
   */
  plus(val: Param): Ret;
  /**
   * Subtract `val` from this value.
   *
   * @param val Right operand.
   */
  minus(val: Param): Ret;

  /**
   * Multiply this value by `val`.
   *
   * @param val Right operand.
   */
  multiplies(val: Param): Ret;
  /**
   * Divide this value by `val`.
   *
   * @param val Divisor.
   */
  divides(val: Param): Ret;
  /**
   * Compute the remainder of dividing this value by `val`.
   *
   * @param val Divisor.
   */
  modules(val: Param): Ret;
}
