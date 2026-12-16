//================================================================
/**
 * @packageDocumentation
 * @module std
 */
//================================================================

/**
 * Test whether the code runs on Node.js.
 *
 * Detects Node.js by `global.process.versions.node`, and caches the result of
 * the first call.
 */
export function is_node(): boolean {
  if (is_node_ === null)
    is_node_ = typeof global === "object" && is_node_process(global);
  return is_node_;
}

/**
 * Test whether `m` is the global object of Node.js.
 *
 * @param m Global object to inspect, or `null`.
 *
 * @internal
 */
function is_node_process(m: typeof global | null): boolean {
  return (
    m !== null &&
    typeof m.process === "object" &&
    m.process !== null &&
    typeof m.process.versions === "object" &&
    m.process.versions !== null &&
    typeof m.process.versions.node !== "undefined"
  );
}

/**
 * Cached result of {@link is_node}; `null` before the first call.
 *
 * @internal
 */
let is_node_: boolean | null = null;
