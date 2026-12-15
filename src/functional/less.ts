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
  x = (x as any).valueOf() as T;
  y = (y as any).valueOf() as T;

  // DO COMPARE
  if (x instanceof Object)
    if (((<any>x) as IComparable<T>).less instanceof Function)
      // has less()
      return ((<any>x) as IComparable<T>).less(y);
    else return get_uid(<any>x) < get_uid(<any>y);
  else return x < y;
}
