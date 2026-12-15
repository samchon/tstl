//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { IComputable } from "../../numeric/IComputable";

export type ComputableParam<Y, Ret, Key extends keyof IComputable<Y, Ret>> =
  | number
  | Pick<IComputable<Y, Ret>, Key>;
