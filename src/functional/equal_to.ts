//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { _Is_object } from "../internal/functional/_Is_object";
import { _Value_of } from "../internal/functional/_Value_of";
import { IComparable } from "./IComparable";

/**
 * Test whether two values are equal.
 *
 * Each truthy operand with a `valueOf` method is first replaced by its
 * `valueOf()`. Then `x.equals(y)` decides when `x` is an object with an
 * `equals` method, and strict equality `===` decides otherwise, so `NaN`
 * equals nothing.
 *
 * @param x Left operand.
 * @param y Right operand.
 */
export function equal_to<T>(x: T, y: T): boolean {
  // CONVERT TO PRIMITIVE TYPE
  x = x ? _Value_of(x) : x;
  y = y ? _Value_of(y) : y;

  // DO COMPARE
  if (_Is_object(x)) {
    const comparable: Partial<IComparable<T>> = x as Partial<IComparable<T>>;
    if (typeof comparable.equals === "function") return comparable.equals(y);
  }
  return x === y;
}
