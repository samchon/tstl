//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ComputableParam } from "../internal/numeric/ComputableParam";
import { IComputable } from "./IComputable";

export function divides<X extends ComputableParam<Y, Ret, "divides">, Y = X, Ret = X>(
  x: X,
  y: Y,
): Ret {
  if ((x as Partial<IComputable<Y, Ret>>).divides instanceof Function)
    return (x as Partial<IComputable<Y, Ret>>).divides!(y);
  else return <any>(<any>x / <any>y);
}
