//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IComputable } from "./IComputable";

/**
 * Add two values.
 *
 * Returns `x.plus(y)` when `x` has a `plus` method, and `x + y` otherwise,
 * which concatenates strings. The method test uses `instanceof`, so a method
 * from another realm is not called.
 *
 * @param x Left operand.
 * @param y Right operand.
 */
export function plus<X extends PlusParam<Y, Ret>, Y = X, Ret = X>(
  x: X,
  y: Y,
): Ret {
  const computable: Partial<IComputable<Y, Ret>> = x as Partial<
    IComputable<Y, Ret>
  >;
  if (computable.plus instanceof Function) return computable.plus(y);

  // `+` ADDS NUMBERS AND JOINS STRINGS, BUT TYPESCRIPT TYPES ONLY ONE OF THEM
  return ((x as string) + (y as string)) as Ret;
}

/**
 * Left operand type that {@link plus} accepts.
 */
type PlusParam<Y, Ret> = number | string | Pick<IComputable<Y, Ret>, "plus">;
