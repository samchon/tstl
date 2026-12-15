//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IComparable } from "./IComparable";

/**
 * Test whether two values are equivalent.
 *
 * Each truthy operand is first replaced by its `valueOf()`; one without that
 * method, such as `Object.create(null)`, makes the call throw a native
 * `TypeError`. Then `x.equals(y)` decides when `x` is an object with an
 * `equals` method, and strict equality `===` decides otherwise, so `NaN`
 * equals nothing. The object and method tests use `instanceof`, so an object
 * or method from another realm falls to `===`.
 *
 * @param x Left operand.
 * @param y Right operand.
 */
export function equal_to<T>(x: T, y: T): boolean {
  // CONVERT TO PRIMITIVE TYPE
  x = x ? (x.valueOf() as T) : x;
  y = y ? (y.valueOf() as T) : y;

  // DO COMPARE
  if (x instanceof Object) {
    const comparable: Partial<IComparable<T>> = x as Partial<IComparable<T>>;
    if (comparable.equals instanceof Function) return comparable.equals(y);
  }
  return x === y;
}
