//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IComparable } from "./IComparable";
import { get_uid } from "./get_uid";

/**
 * Test whether `x` precedes `y`. Both operands are first converted with
 * `valueOf()`. Then `x.less(y)` is used when available, other objects are
 * ordered by their internal identifiers, and primitive values use JavaScript's
 * `<` operator.
 *
 * @param x Left-hand operand.
 * @param y Right-hand operand.
 * @returns Whether `x` precedes `y`.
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
