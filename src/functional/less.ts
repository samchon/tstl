//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { _Is_object } from "../internal/functional/_Is_object";
import { _Value_of } from "../internal/functional/_Value_of";
import { IComparable } from "./IComparable";
import { get_uid } from "./get_uid";

/**
 * Test whether `x` precedes `y`.
 *
 * Neither operand may be `null` or `undefined`. Each one with a `valueOf`
 * method is first replaced by its `valueOf()`. Then `x.less(y)` decides when
 * `x` is an object with a `less` method. Other objects are ordered by their
 * {@link get_uid} identifiers, which follow the order in which the objects
 * first received one. Primitives are compared by the `<` operator.
 *
 * @param x Left operand.
 * @param y Right operand.
 */
export function less<T>(x: T, y: T): boolean {
  // CONVERT TO PRIMITIVE TYPE
  x = _Value_of(x);
  y = _Value_of(y);

  // DO COMPARE
  if (_Is_object(x)) {
    const comparable: Partial<IComparable<T>> = x as Partial<IComparable<T>>;
    if (typeof comparable.less === "function") return comparable.less(y);

    // Y SHARES THE TYPE OF X, SO IT IS AN OBJECT TOO
    return get_uid(x) < get_uid(y as object);
  }
  return x < y;
}
