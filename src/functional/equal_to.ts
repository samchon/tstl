//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IComparable } from "./IComparable";

/**
 * Test whether `x` equals `y`. Both operands are first converted with
 * `valueOf()`; then `x.equals(y)` is used when available, or strict equality
 * otherwise.
 *
 * @param x Left-hand operand.
 * @param y Right-hand operand.
 * @returns Whether the two values are equivalent.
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
