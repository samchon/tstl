//================================================================

/**
 * @packageDocumentation
 * @module std.internal
 */
//================================================================
import { is_node } from "../utility/is_node";
import { IGlobal } from "./IGlobal";

/**
 * Get the global object, initializing the identifier counter on the first call.
 *
 * Returns `global` on Node.js and `self` elsewhere, and caches it.
 *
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
 * Cached global object; `null` before the first call of `_Get_root()`.
 *
 * @internal
 */
let __s_pRoot: IGlobal | null = null;
