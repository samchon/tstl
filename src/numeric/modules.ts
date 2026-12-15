//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ComputableParam } from "../internal/numeric/ComputableParam";
import { IComputable } from "./IComputable";

/**
 * Compute the remainder of dividing `x` by `y`.
 *
 * The counterpart of C++ `std::modulus`. Returns `x.modules(y)` when `x` has a
 * `modules` method, and `x % y` otherwise, whose sign follows `x`. The method
 * test uses `instanceof`, so a method from another realm is not called.
 *
 * @param x Dividend.
 * @param y Divisor.
 */
export function modules<
  X extends ComputableParam<Y, Ret, "modules">,
  Y = X,
  Ret = X,
>(x: X, y: Y): Ret {
  const computable: Partial<IComputable<Y, Ret>> = x as Partial<
    IComputable<Y, Ret>
  >;
  if (computable.modules instanceof Function) return computable.modules(y);

  // WITHOUT THE METHOD, BOTH OPERANDS ARE NUMBERS
  return ((x as number) % (y as number)) as Ret;
}
