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
    const root: Partial<IGlobal> = (
      is_node() ? global : self
    ) as Partial<IGlobal>;
    if (root.__s_iUID === undefined) root.__s_iUID = 0;

    // THE GLOBAL OBJECT NOW CARRIES THE COUNTER
    __s_pRoot = root as IGlobal;
  }
  return __s_pRoot;
}

/**
 * @internal
 */
let __s_pRoot: IGlobal | null = null;
