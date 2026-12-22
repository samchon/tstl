//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IComputable } from "./IComputable";

/**
 * Divide `x` by `y`.
 *
 * Returns `x.divides(y)` when `x` has a `divides` method, and `x / y`
 * otherwise.
 *
 * @param x Dividend.
 * @param y Divisor.
 */
export function divides<X extends Param<Y, Ret, "divides">, Y = X, Ret = X>(
  x: X,
  y: Y,
): Ret {
  const computable: Partial<IComputable<Y, Ret>> = x as Partial<
    IComputable<Y, Ret>
  >;
  if (typeof computable.divides === "function") return computable.divides(y);

  // WITHOUT THE METHOD, BOTH OPERANDS ARE NUMBERS
  return ((x as number) / (y as number)) as Ret;
}

/**
 * Left operand type: a number, or an object with the method named `Key`.
 */
type Param<Y, Ret, Key extends keyof IComputable<Y, Ret>> =
  | number
  | Pick<IComputable<Y, Ret>, Key>;
