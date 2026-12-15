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
  const computable: Partial<IComputable<Y, Ret>> = x as Partial<
    IComputable<Y, Ret>
  >;
  if (computable.multiplies instanceof Function)
    return computable.multiplies(y);

  // WITHOUT THE METHOD, BOTH OPERANDS ARE NUMBERS
  return ((x as number) * (y as number)) as Ret;
}
