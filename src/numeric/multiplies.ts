//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { ComputableParam } from "../internal/numeric/ComputableParam";
import { IComputable } from "./IComputable";

export function multiplies<
  X extends ComputableParam<Y, Ret, "multiplies">,
  Y = X,
  Ret = X,
>(x: X, y: Y): Ret {
  if ((x as Partial<IComputable<Y, Ret>>).multiplies instanceof Function)
    return (x as Partial<IComputable<Y, Ret>>).multiplies!(y);
  else return <any>(<any>x * <any>y);
}
