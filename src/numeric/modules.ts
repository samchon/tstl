//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IComputable } from "./IComputable";

/**
 * Compute the remainder of dividing `x` by `y`.
 *
 * The counterpart of C++ `std::modulus`. Returns `x.modules(y)` when `x` has a
 * `modules` method, and `x % y` otherwise, whose sign follows `x`.
 *
 * @param x Dividend.
 * @param y Divisor.
 */
export function modules<X extends Param<Y, Ret, "modules">, Y = X, Ret = X>(
  x: X,
  y: Y,
): Ret {
  const computable: Partial<IComputable<Y, Ret>> = x as Partial<
    IComputable<Y, Ret>
  >;
  if (typeof computable.modules === "function") return computable.modules(y);

  // WITHOUT THE METHOD, BOTH OPERANDS ARE NUMBERS
  return ((x as number) % (y as number)) as Ret;
}

/**
 * Left operand type: a number, or an object with the method named `Key`.
 */
type Param<Y, Ret, Key extends keyof IComputable<Y, Ret>> =
  | number
  | Pick<IComputable<Y, Ret>, Key>;
