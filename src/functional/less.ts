//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IComparable } from "./IComparable";
import { get_uid } from "./get_uid";

/**
 * Test whether `x` precedes `y`.
 *
 * Both operands are first replaced by their `valueOf()`, so neither may be
 * `null`, `undefined` or an object without that method, such as
 * `Object.create(null)`. Then `x.less(y)` decides when `x` is an object with a
 * `less` method. Other objects are ordered by their {@link get_uid}
 * identifiers, which follow the order in which the objects first received
 * one; a non-extensible object that has none yet makes the call throw a
 * native `TypeError`. Primitives are compared by the `<` operator. The object
 * and method tests use `instanceof`, so an `x` from another realm is compared
 * by `<` too, a `y` from another realm takes the identifier `0` against an
 * `x` without a `less` method, and a `less` method from another realm is
 * ignored.
 *
 * @param x Left operand.
 * @param y Right operand.
 */
export function less<T>(x: T, y: T): boolean {
  // CONVERT TO PRIMITIVE TYPE
  x = (x as {}).valueOf() as T;
  y = (y as {}).valueOf() as T;

  // DO COMPARE
  if (x instanceof Object) {
    const comparable: Partial<IComparable<T>> = x as Partial<IComparable<T>>;
    if (comparable.less instanceof Function) return comparable.less(y);

    // Y SHARES THE TYPE OF X, SO IT IS AN OBJECT TOO
    return get_uid(x) < get_uid(y as object);
  }
  return x < y;
}
