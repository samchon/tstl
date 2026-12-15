//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IComputable } from "./IComputable";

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

type PlusParam<Y, Ret> = number | string | Pick<IComputable<Y, Ret>, "plus">;
