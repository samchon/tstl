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
  x = x ? ((x as any).valueOf() as T) : x;
  y = y ? ((y as any).valueOf() as T) : y;

  // DO COMPARE
  if (
    x instanceof Object &&
    ((<any>x) as IComparable<T>).equals instanceof Function
  )
    return ((<any>x) as IComparable<T>).equals(y);
  else return x === y;
}
