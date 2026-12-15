//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ComputableParam } from "../internal/numeric/ComputableParam";
import { IComputable } from "./IComputable";

export function minus<X extends ComputableParam<Y, Ret, "minus">, Y = X, Ret = X>(
  x: X,
  y: Y,
): Ret {
  if ((x as Partial<IComputable<Y, Ret>>).minus instanceof Function)
    return (x as Partial<IComputable<Y, Ret>>).minus!(y);
  else return (<any>x - <any>y) as any;
}
