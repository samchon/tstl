//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IComputable } from "../../numeric/IComputable";

/**
 * Left operand type of an arithmetic function object.
 *
 * A number, or an object with the method named `Key`.
 */
export type ComputableParam<Y, Ret, Key extends keyof IComputable<Y, Ret>> =
  | number
  | Pick<IComputable<Y, Ret>, Key>;
