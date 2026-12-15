//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { INegatable } from "./INegatable";

export function negate<X extends number | INegatable<Ret>, Ret = X>(x: X): Ret {
  if ((x as INegatable<Ret>).negate instanceof Function)
    return (x as INegatable<Ret>).negate();
  else return <any>-(x as number);
}
