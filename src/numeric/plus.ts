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
  if ((x as Partial<IComputable<Y, Ret>>).plus instanceof Function)
    return (x as Partial<IComputable<Y, Ret>>).plus!(y);
  else return <any>x + y;
}

type PlusParam<Y, Ret> = number | string | Pick<IComputable<Y, Ret>, "plus">;
