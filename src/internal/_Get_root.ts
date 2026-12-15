//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { is_node } from "../utility/is_node";
import { IGlobal } from "./IGlobal";

/**
 * @internal
 */
export function _Get_root(): IGlobal {
  if (__s_pRoot === null) {
    __s_pRoot = (is_node() ? global : self) as any;
    if (__s_pRoot!.__s_iUID === undefined) __s_pRoot!.__s_iUID = 0;
  }
  return __s_pRoot!;
}

/**
 * @internal
 */
let __s_pRoot: IGlobal | null = null;
