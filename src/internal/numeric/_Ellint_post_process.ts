//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { InvalidArgument } from "../../exception/InvalidArgument";
import { MathUtil } from "./MathUtil";

export function _Ellint_post_process(
  func: string,
  k: number,
  phi: number,
  formula: (x: number) => number,
): number {
  if (Math.abs(k) > 1)
    throw new InvalidArgument(
      `Error on std.${func}(): must be |k| <= 1 -> (k = ${k}).`,
    );

  const area: number = MathUtil.integral(formula, 0, phi);
  return phi < 0 ? -area : area;
}
