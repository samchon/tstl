//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { INegatable } from "./INegatable";

export function negate<X extends number | INegatable<Ret>, Ret = X>(x: X): Ret {
  const negatable: Partial<INegatable<Ret>> = x as Partial<INegatable<Ret>>;
  if (negatable.negate instanceof Function) return negatable.negate();

  // WITHOUT THE METHOD, THE OPERAND IS A NUMBER
  return -(x as number) as Ret;
}
