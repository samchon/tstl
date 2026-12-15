//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ComputableParam } from "../internal/numeric/ComputableParam";
import { IComputable } from "./IComputable";

/**
 * Divide `x` by `y`.
 *
 * Returns `x.divides(y)` when `x` has a `divides` method, and `x / y`
 * otherwise. The method test uses `instanceof`, so a method from another
 * realm is not called.
 *
 * @param x Dividend.
 * @param y Divisor.
 */
export function divides<
  X extends ComputableParam<Y, Ret, "divides">,
  Y = X,
  Ret = X,
>(x: X, y: Y): Ret {
  const computable: Partial<IComputable<Y, Ret>> = x as Partial<
    IComputable<Y, Ret>
  >;
  if (computable.divides instanceof Function) return computable.divides(y);

  // WITHOUT THE METHOD, BOTH OPERANDS ARE NUMBERS
  return ((x as number) / (y as number)) as Ret;
}
