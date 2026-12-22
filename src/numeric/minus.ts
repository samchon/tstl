//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IComputable } from "./IComputable";

/**
 * Subtract `y` from `x`.
 *
 * Returns `x.minus(y)` when `x` has a `minus` method, and `x - y` otherwise.
 *
 * @param x Left operand.
 * @param y Right operand.
 */
export function minus<X extends Param<Y, Ret, "minus">, Y = X, Ret = X>(
  x: X,
  y: Y,
): Ret {
  const computable: Partial<IComputable<Y, Ret>> = x as Partial<
    IComputable<Y, Ret>
  >;
  if (typeof computable.minus === "function") return computable.minus(y);

  // WITHOUT THE METHOD, BOTH OPERANDS ARE NUMBERS
  return ((x as number) - (y as number)) as Ret;
}

/**
 * Left operand type: a number, or an object with the method named `Key`.
 */
type Param<Y, Ret, Key extends keyof IComputable<Y, Ret>> =
  | number
  | Pick<IComputable<Y, Ret>, Key>;
