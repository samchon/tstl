//================================================================

/**
 * @packageDocumentation
 * @module std
 */
//================================================================
import { IEmpty } from "../internal/container/partial/IEmpty";

/**
 * Test whether an array or a TSTL container has no element.
 *
 * @param source Array or container to inspect.
 * @returns `source.empty()` for a TSTL container. For a native array, `true`
 * when the array has no element.
 */
export function empty(source: Array<any> | IEmpty): boolean {
  if (source instanceof Array) return source.length === 0;
  else return source.empty();
}
