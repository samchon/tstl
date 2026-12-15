//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ComputableParam } from "../internal/numeric/ComputableParam";
import { IComputable } from "./IComputable";

export function modules<X extends ComputableParam<Y, Ret, "modules">, Y = X, Ret = X>(
  x: X,
  y: Y,
): Ret {
  if ((x as Partial<IComputable<Y, Ret>>).modules instanceof Function)
    return (x as Partial<IComputable<Y, Ret>>).modules!(y);
  else return <any>(<any>x % <any>y);
}
