//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ComputableParam } from "../internal/numeric/ComputableParam";
import { IComputable } from "./IComputable";

/**
 * Subtract `y` from `x`.
 *
 * Returns `x.minus(y)` when `x` has a `minus` method, and `x - y` otherwise.
 * The method test uses `instanceof`, so a method from another realm is not
 * called.
 *
 * @param x Left operand.
 * @param y Right operand.
 */
export function minus<
  X extends ComputableParam<Y, Ret, "minus">,
  Y = X,
  Ret = X,
>(x: X, y: Y): Ret {
  const computable: Partial<IComputable<Y, Ret>> = x as Partial<
    IComputable<Y, Ret>
  >;
  if (computable.minus instanceof Function) return computable.minus(y);

  // WITHOUT THE METHOD, BOTH OPERANDS ARE NUMBERS
  return ((x as number) - (y as number)) as Ret;
}
